<?php

namespace App\Services;

use App\Models\Categorie;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Analyse la photo d'un vêtement pour remplir le formulaire automatiqmeent
 *
 * Le travail se fait en deux temps :
 *
 *   1. On calcule la couleur dominante directement sur la photo
 *      Ça se passe sur le serveur, sans Internet, donc ça marche toujours
 *
 *   2. On demande à Gemini la catégorie, le motif et un nom
 *      Si ça échoue, on garde au moins la couleur du premier temps
 *
 * La photo n'est décodée qu'une seule fois, au début
 */
class ScanVetementService
{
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

        // Photo illisible ou format inconnu : on renvoie des champs vides
        // plutôt que de planter.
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
     * Les pixels presque blancs ou presque noirs sont ignorés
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
                // ensemble : sinon chaque pixel serait unique et aucune
                // couleur ne ressortirait.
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

        // On ajoute 16 pour tomber au milieu de la teinte arrondie.
        return sprintf(
            '#%02X%02X%02X',
            min(255, $rouge * 32 + 16),
            min(255, $vert * 32 + 16),
            min(255, $bleu * 32 + 16),
        );
    }

    // ══════════════════ 2. La reconnaissance ══════════════════

    /**
     * Prépare une version légère de la photo pour l'envoi.
     *
     * Gemini reconnaît un vêtement tout aussi bien à 768 pixels qu'à
     * 4000, et l'envoi est bien plus rapide.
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

        // On ne détruit que la copie : l'image d'origine sert encore.
        if ($copie !== null && $copie !== false) {
            imagedestroy($copie);
        }

        return base64_encode($binaire);
    }

    /**
     * Envoie la photo à Gemini et lit sa réponse
     *
     * Renvoie null dès que quelque chose se passe mal, quelle qu'en soit
     * la raison. On garde alors la couleur calculée en premier.
     */
    private function reconnaitre(\GdImage $image): ?array
    {
        $cle = config('services.gemini.key');

        if (empty($cle)) {
            return null;
        }

        // On donne à Gemini la liste des catégories de notre base : il est
        // obligé de choisir dedans, donc il répond toujours avec un nom
        // qui existe ici
        $categories = Categorie::orderBy('nom')->pluck('nom')->all();

        $consigne = <<<TEXTE
            Tu analyses la photo d'un vêtement pour une application de garde-robe.

            - categorie : choisis exactement une valeur de la liste autorisée.
            - motif : uni, rayé, à carreaux, imprimé, à pois, ou autre.
            - couleur_hex : la couleur dominante du VÊTEMENT, jamais celle du fond.
              Ignore les reflets et les brillances : donne la couleur du tissu.
            - nom_suggere : un nom court et descriptif en français, 3 mots maximum.
            TEXTE;

        $url = sprintf(
            '%s/%s:generateContent',
            config('services.gemini.url'),
            config('services.gemini.model'),
        );

        try {
            // Le service de Google est parfois momentanément surchargé :
            // on réessaie deux fois avant d'abandonner
            $reponse = Http::timeout(30)
                ->retry(2, 1500, throw: false)
                ->withQueryParameters(['key' => $cle])
                ->post($url, [
                    'contents' => [[
                        'parts' => [
                            ['text' => $consigne],
                            ['inline_data' => [
                                'mime_type' => 'image/jpeg',
                                'data'      => $this->imageReduite($image),
                            ]],
                        ],
                    ]],
                    'generationConfig' => [
                        // Oblige Gemini à répondre en JSON, avec exactement
                        // les quatre champs décrits plus bas
                        'responseMimeType' => 'application/json',

                        // Empêche Gemini de longuement réfléchir avant de
                        // répondre : inutile pour reconnaître un vêtement.
                        'thinkingConfig' => ['thinkingBudget' => 0],

                        'responseSchema' => [
                            'type' => 'OBJECT',
                            'properties' => [
                                'categorie'   => ['type' => 'STRING', 'enum' => $categories],
                                'motif'       => ['type' => 'STRING'],
                                'couleur_hex' => ['type' => 'STRING'],
                                'nom_suggere' => ['type' => 'STRING'],
                            ],
                            'required' => ['categorie'],
                        ],
                    ],
                ]);

            if ($reponse->failed()) {
                Log::warning('Scan Gemini : réponse en échec', [
                    'statut' => $reponse->status(),
                    'corps'  => $reponse->body(),
                ]);
                return null;
            }

            $donnees = json_decode(
                $reponse->json('candidates.0.content.parts.0.text') ?? '',
                true,
            );

            if (! is_array($donnees) || ! isset($donnees['categorie'])) {
                Log::warning('Scan Gemini : réponse inexploitable');
                return null;
            }

            // On retrouve l'identifiant de la catégorie dans notre base
            // à partir du nom renvoyé.
            $categorie = Categorie::where('nom', $donnees['categorie'])->first();

            $sortie = [
                'categorie_id' => $categorie?->id,
                'categorie'    => $categorie?->nom,
                'motif'        => $donnees['motif'] ?? null,
                'nom_suggere'  => $donnees['nom_suggere'] ?? null,
            ];

            // On ne retient la couleur de Gemini que si elle est bien
            // écrite. Sinon on garde celle calculée sur les pixels.
            if (
                isset($donnees['couleur_hex'])
                && preg_match('/^#[0-9A-Fa-f]{6}$/', $donnees['couleur_hex'])
            ) {
                $sortie['couleur_hex'] = strtoupper($donnees['couleur_hex']);
            }

            return $sortie;
        } catch (\Throwable $e) {
            Log::warning('Scan Gemini : erreur', ['message' => $e->getMessage()]);
            return null;
        }
    }
}
