<?php

namespace App\Services;

use App\Models\Categorie;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Analyse la photo d'un vêtement pour remplir le formulaire tout seul
 *
 * Le travail se fait en deux temps :
 *
 *   1. On calcule la couleur dominante directement sur la photo
 *      Ça se passe sur le serveur, sans Internet, donc ça marche toujours
 *
 *   2. On demande à Gemini la catégorie, le motif et un nom
 *      Si ça échoue, on garde au moins la couleur du premier temps
 *
 * Plusieurs modèles sont essayés dans l'ordre : Google en retire et en
 * renomme régulièrement, cette liste évite d'avoir à intervenir
 */
class ScanVetementService
{
    /** Délai accordé à chaque modèle, en secondes */
    private const DELAI = 12;

    /**
     * Liste fermée des motifs
     *
     * Doit rester identique à celle de mobile/src/constants/motifs.ts,
     * sinon le scan proposerait des valeurs absentes du formulaire
     */
    public const MOTIFS = [
        'Uni',
        'Rayé',
        'À carreaux',
        'Imprimé',
        'Fleuri',
        'À pois',
        'Motif animal',
        'Camouflage',
        'Tie-dye',
        'Logo',
    ];

    public function analyser(UploadedFile $photo): array
    {
        $resultat = [
            'couleur_hex'  => null,
            'categorie_id' => null,
            'categorie'    => null,
            'motif'        => null,
            'nom_suggere'  => null,
            'source'       => 'couleur',
        ];

        $image = @imagecreatefromstring(file_get_contents($photo->getRealPath()));

        // Photo illisible ou format inconnu, on renvoie des champs vides
        // plutôt que de planter
        if ($image === false) {
            return $resultat;
        }

        $resultat['couleur_hex'] = $this->couleurDominante($image);
        $reconnaissance = $this->reconnaitre($image);

        imagedestroy($image);

        if ($reconnaissance !== null) {
            $resultat = array_merge($resultat, $reconnaissance);
            $resultat['source'] = 'ia';
        }

        return $resultat;
    }

    // ══════════════════ 1. La couleur ══════════════════

    /**
     * Trouve la couleur dominante du vêtement
     *
     * On travaille sur une copie rétrécie à 60 × 80 pixels, et on ne
     * regarde que le milieu de l'image : le vêtement y est cadré, les
     * bords sont surtout du fond
     *
     * Les pixels presque blancs ou presque noirs sont ignorés, ce sont
     * en général le fond ou les ombres, pas le tissu
     */
    private function couleurDominante(\GdImage $image): ?string
    {
        $petite = imagescale($image, 60, 80);

        if ($petite === false) {
            return null;
        }

        $couleursUtiles = [];
        $toutesLesCouleurs = [];

        for ($x = 15; $x < 45; $x++) {
            for ($y = 20; $y < 60; $y++) {
                $pixel = imagecolorat($petite, $x, $y);
                $rouge = ($pixel >> 16) & 0xFF;
                $vert  = ($pixel >> 8) & 0xFF;
                $bleu  = $pixel & 0xFF;

                // On arrondit les teintes proches pour qu'elles comptent
                // ensemble, sinon chaque pixel serait unique
                $teinte = intdiv($rouge, 32) . '-' . intdiv($vert, 32) . '-' . intdiv($bleu, 32);

                $toutesLesCouleurs[$teinte] = ($toutesLesCouleurs[$teinte] ?? 0) + 1;

                $clarte = ($rouge + $vert + $bleu) / 3;
                if ($clarte > 240 || $clarte < 15) {
                    continue;
                }

                $couleursUtiles[$teinte] = ($couleursUtiles[$teinte] ?? 0) + 1;
            }
        }

        imagedestroy($petite);

        // Si tout a été écarté, le vêtement est vraiment blanc ou noir
        $retenues = $couleursUtiles ?: $toutesLesCouleurs;

        if ($retenues === []) {
            return null;
        }

        arsort($retenues);
        [$rouge, $vert, $bleu] = explode('-', array_key_first($retenues));

        // On ajoute 16 pour tomber au milieu de la teinte arrondie
        return sprintf(
            '#%02X%02X%02X',
            min(255, $rouge * 32 + 16),
            min(255, $vert * 32 + 16),
            min(255, $bleu * 32 + 16),
        );
    }

    // ══════════════════ 2. La reconnaissance ══════════════════

    /**
     * Prépare une version légère de la photo pour l'envoi
     *
     * Gemini reconnaît un vêtement tout aussi bien à 768 pixels qu'à
     * 4000, et l'envoi est bien plus rapide
     */
    private function imageReduite(\GdImage $image): string
    {
        $plusGrandCote = max(imagesx($image), imagesy($image));
        $aEnvoyer = $image;
        $copie = null;

        if ($plusGrandCote > 768) {
            $reduction = 768 / $plusGrandCote;
            $copie = imagescale(
                $image,
                (int) round(imagesx($image) * $reduction),
                (int) round(imagesy($image) * $reduction),
            );

            if ($copie !== false) {
                $aEnvoyer = $copie;
            }
        }

        ob_start();
        imagejpeg($aEnvoyer, null, 85);
        $binaire = ob_get_clean();

        // On ne détruit que notre copie, l'image d'origine sert encore
        if ($copie !== null && $copie !== false) {
            imagedestroy($copie);
        }

        return base64_encode($binaire);
    }

    /**
     * Essaie chaque modèle de la liste jusqu'à ce que l'un réponde
     */
    private function reconnaitre(\GdImage $image): ?array
    {
        $cle = config('services.gemini.key');

        if (empty($cle)) {
            return null;
        }

        $categories = Categorie::orderBy('nom')->get(['nom', 'description']);
        $imageEncodee = $this->imageReduite($image);

        foreach (config('services.gemini.models') as $modele) {
            $donnees = $this->interroger($cle, $modele, $imageEncodee, $categories);

            if ($donnees !== null) {
                Log::info('Scan Gemini : reussi', ['modele' => $modele]);
                return $this->mettreEnForme($donnees);
            }
        }

        Log::warning('Scan Gemini : aucun modele n a repondu');
        return null;
    }

    /**
     * Un seul appel, vers un seul modèle
     *
     * On envoie la définition de chaque catégorie en plus de son nom :
     * sans cela le modèle devait deviner ce que « Cardigan » signifie
     * chez nous, et confondait les catégories voisines
     */
    private function interroger(
        string $cle,
        string $modele,
        string $imageEncodee,
        $categories,
    ): ?array {
        $definitions = $categories
            ->map(fn($c) => "- {$c->nom} : {$c->description}")
            ->implode("\n");

        $noms = $categories->pluck('nom')->all();

        $consigne = <<<TEXTE
            Tu analyses la photo d'un vêtement pour une application de garde-robe.

            Choisis la catégorie dans cette liste, en te fiant aux définitions :

            {$definitions}

            Règles :
            - categorie : exactement une valeur de la liste ci-dessus.
            - motif : exactement une valeur de la liste autorisée.
            - couleur_hex : la couleur dominante du VÊTEMENT, jamais celle du fond.
              Ignore les reflets et les brillances, donne la couleur du tissu.
            - nom_suggere : un nom court et descriptif en français, 3 mots maximum.
            TEXTE;

        $url = sprintf('%s/%s:generateContent', config('services.gemini.url'), $modele);

        try {
            $reponse = Http::timeout(self::DELAI)
                ->withQueryParameters(['key' => $cle])
                ->post($url, [
                    'contents' => [[
                        'parts' => [
                            ['text' => $consigne],
                            ['inline_data' => [
                                'mime_type' => 'image/jpeg',
                                'data'      => $imageEncodee,
                            ]],
                        ],
                    ]],

                    // Pas de thinkingConfig : les modèles "lite" le refusent
                    // avec une erreur 400, sans gain de vitesse mesurable
                    'generationConfig' => [
                        'responseMimeType' => 'application/json',
                        'responseSchema' => [
                            'type' => 'OBJECT',
                            'properties' => [
                                'categorie'   => ['type' => 'STRING', 'enum' => $noms],
                                'motif'       => ['type' => 'STRING', 'enum' => self::MOTIFS],
                                'couleur_hex' => ['type' => 'STRING'],
                                'nom_suggere' => ['type' => 'STRING'],
                            ],
                            'required' => ['categorie'],
                        ],
                    ],
                ]);

            if ($reponse->failed()) {
                Log::warning('Scan Gemini : modele en echec', [
                    'modele' => $modele,
                    'statut' => $reponse->status(),
                    'corps'  => mb_substr($reponse->body(), 0, 400),
                ]);
                return null;
            }

            $donnees = json_decode(
                $reponse->json('candidates.0.content.parts.0.text') ?? '',
                true,
            );

            return (is_array($donnees) && isset($donnees['categorie'])) ? $donnees : null;
        } catch (\Throwable $e) {
            Log::warning('Scan Gemini : modele injoignable', [
                'modele'  => $modele,
                'message' => $e->getMessage(),
            ]);
            return null;
        }
    }

    /**
     * Traduit la réponse brute en valeurs utilisables par le formulaire
     */
    private function mettreEnForme(array $donnees): array
    {
        $categorie = Categorie::where('nom', $donnees['categorie'])->first();

        $sortie = [
            'categorie_id' => $categorie?->id,
            'categorie'    => $categorie?->nom,
            'nom_suggere'  => $donnees['nom_suggere'] ?? null,
            'motif'        => null,
        ];

        // On n'accepte le motif que s'il figure dans la liste fermée
        if (isset($donnees['motif']) && in_array($donnees['motif'], self::MOTIFS, true)) {
            $sortie['motif'] = $donnees['motif'];
        }

        // On ne retient la couleur du modèle que si elle est bien écrite,
        // sinon on garde celle calculée sur les pixels
        if (
            isset($donnees['couleur_hex'])
            && preg_match('/^#[0-9A-Fa-f]{6}$/', $donnees['couleur_hex'])
        ) {
            $sortie['couleur_hex'] = strtoupper($donnees['couleur_hex']);
        }

        return $sortie;
    }
}
