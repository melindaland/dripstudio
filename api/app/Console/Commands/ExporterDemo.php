<?php

/** Exporte un compte vers database/demo, pour alimenter le compte de demonstration */

namespace App\Console\Commands;

use App\Models\Profil;
use App\Models\Tenue;
use App\Models\User;
use App\Models\Vetement;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

class ExporterDemo extends Command
{
    protected $signature = 'demo:exporter {email : Adresse du compte a exporter}';

    protected $description = 'Ecrit une copie anonyme d un dressing dans database/demo';

    /**
     * Position de repli, par ville, quand le profil en indique une
     *
     * On ne livre jamais la position reelle du profil dans un depot :
     * elle designe un domicile. Le centre de la ville suffit a faire
     * fonctionner la meteo
     */
    private const CENTRES = [
        'belfort'     => [47.6380, 6.8628],
        'montbeliard' => [47.5100, 6.7986],
        'besancon'    => [47.2378, 6.0241],
        'mulhouse'    => [47.7508, 7.3359],
        'strasbourg'  => [48.5734, 7.7521],
        'lyon'        => [45.7640, 4.8357],
        'paris'       => [48.8566, 2.3522],
    ];

    public function handle(): int
    {
        $utilisateur = User::where('email', $this->argument('email'))->first();

        if ($utilisateur === null) {
            $this->error('Aucun compte avec cette adresse.');
            return self::FAILURE;
        }

        $dossier = database_path('demo');
        $photos  = $dossier . '/photos';

        if (!is_dir($photos)) {
            mkdir($photos, 0755, true);
        }

        $export = [
            'profil'    => $this->profil($utilisateur->id),
            'vetements' => $this->vetements($utilisateur->id, $photos),
            'tenues'    => [],
        ];

        // Les tenues referencent les vetements par leur cle interne
        $clesParId = [];
        foreach ($export['vetements'] as $vetement) {
            $clesParId[$vetement['id_source']] = $vetement['cle'];
        }

        $export['tenues'] = $this->tenues($utilisateur->id, $clesParId);

        // id_source servait au rapprochement, il n a rien a faire dans le fichier
        foreach ($export['vetements'] as &$vetement) {
            unset($vetement['id_source']);
        }
        unset($vetement);

        file_put_contents(
            $dossier . '/donnees.json',
            json_encode($export, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n",
        );

        $this->info(sprintf(
            'Export termine : %d vetements, %d tenues, %d photos.',
            count($export['vetements']),
            count($export['tenues']),
            count(glob($photos . '/*')),
        ));

        return self::SUCCESS;
    }

    /**
     * Profil sans identifiant ni position reelle
     *
     * @return array<string, mixed>
     */
    private function profil(int $userId): array
    {
        $profil = Profil::where('user_id', $userId)->first();

        $ville = $profil?->ville_defaut;
        $cle = $this->sansAccents((string) $ville);
        [$latitude, $longitude] = self::CENTRES[$cle] ?? self::CENTRES['paris'];

        return [
            'pseudo'       => $profil?->pseudo,
            'taille_haut'  => $profil?->taille_haut,
            'taille_bas'   => $profil?->taille_bas,
            'pointure'     => $profil?->pointure,
            'ville_defaut' => $ville,
            'latitude'     => $latitude,
            'longitude'    => $longitude,
        ];
    }

    /**
     * Vetements non supprimes, avec leurs photos copiees a cote
     *
     * @return list<array<string, mixed>>
     */
    private function vetements(int $userId, string $photos): array
    {
        $pieces = Vetement::query()
            ->where('user_id', $userId)
            ->with(['categorie', 'images'])
            ->orderBy('id')
            ->get();

        $export = [];

        foreach ($pieces as $index => $piece) {
            $images = [];

            foreach ($piece->images as $image) {
                $nom = basename($image->chemin_fichier);

                if (Storage::disk('local')->exists($image->chemin_fichier)) {
                    file_put_contents(
                        $photos . '/' . $nom,
                        Storage::disk('local')->get($image->chemin_fichier),
                    );
                } else {
                    $this->warn('Photo absente du disque, ignoree : ' . $image->chemin_fichier);
                    continue;
                }

                $images[] = [
                    'type'    => $image->type,
                    'dossier' => dirname($image->chemin_fichier),
                    'fichier' => $nom,
                ];
            }

            $export[] = [
                'id_source'           => $piece->id,
                'cle'                 => 'v' . ($index + 1),
                // La categorie est retrouvee par son nom : les identifiants
                // du referentiel changent d une installation a l autre
                'categorie'           => $piece->categorie?->nom,
                'nom'                 => $piece->nom,
                'couleur_hex'         => $piece->couleur_hex,
                'motif'               => $piece->motif,
                'temp_min'            => $piece->temp_min,
                'temp_max'            => $piece->temp_max,
                'impermeable'         => $piece->impermeable,
                'coupe_vent'          => $piece->coupe_vent,
                'nb_ports'            => $piece->nb_ports,
                'derniere_fois_porte' => $piece->derniere_fois_porte?->toDateString(),
                'images'              => $images,
            ];
        }

        return $export;
    }

    /**
     * Tenues non supprimees, avec l ordre des pieces et les ports
     *
     * @param  array<int, string> $clesParId
     * @return list<array<string, mixed>>
     */
    private function tenues(int $userId, array $clesParId): array
    {
        $tenues = Tenue::query()
            ->where('user_id', $userId)
            ->with(['vetements', 'ports'])
            ->orderBy('id')
            ->get();

        $export = [];

        foreach ($tenues as $index => $tenue) {
            $pieces = [];

            foreach ($tenue->vetements as $piece) {
                // Une piece supprimee du dressing n est pas exportee,
                // la tenue est donc exportee sans elle
                if (!isset($clesParId[$piece->id])) {
                    continue;
                }

                $pieces[] = [
                    'vetement'        => $clesParId[$piece->id],
                    'ordre_affichage' => $piece->pivot->ordre_affichage,
                ];
            }

            if ($pieces === []) {
                continue;
            }

            $export[] = [
                'cle'                    => 't' . ($index + 1),
                'nom'                    => $tenue->nom,
                'temperature_generation' => $tenue->temperature_generation,
                'description_meteo'      => $tenue->description_meteo,
                'est_favori'             => $tenue->est_favori,
                'pieces'                 => $pieces,
                'ports'                  => $tenue->ports->map(fn($port) => [
                    'date_portee'        => $port->date_portee->toDateString(),
                    'temperature_reelle' => $port->temperature_reelle,
                ])->all(),
            ];
        }

        return $export;
    }

    /**
     * Minuscules sans accents, pour comparer un nom de ville
     *
     * Table explicite plutot que iconv ASCII//TRANSLIT, dont le resultat
     * depend de la machine : sur macOS il rendait Montbeliard autrement
     * que sur Linux, et la ville n etait pas reconnue
     */
    private function sansAccents(string $texte): string
    {
        $accents = [
            'à' => 'a', 'â' => 'a', 'ä' => 'a', 'á' => 'a', 'ã' => 'a', 'å' => 'a',
            'é' => 'e', 'è' => 'e', 'ê' => 'e', 'ë' => 'e',
            'î' => 'i', 'ï' => 'i', 'í' => 'i',
            'ô' => 'o', 'ö' => 'o', 'ó' => 'o', 'õ' => 'o',
            'ù' => 'u', 'û' => 'u', 'ü' => 'u', 'ú' => 'u',
            'ç' => 'c', 'ñ' => 'n', 'ÿ' => 'y',
        ];

        $minuscules = mb_strtolower(trim($texte), 'UTF-8');

        return strtr($minuscules, $accents);
    }
}
