<?php

/** Recree le compte de demonstration du professeur a partir de database/demo */

namespace Database\Seeders;

use App\Models\Categorie;
use App\Models\ImageVetement;
use App\Models\Profil;
use App\Models\Tenue;
use App\Models\User;
use App\Models\Vetement;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class DemoSeeder extends Seeder
{
    private const EMAIL = 'professeur@dripstudio.test';

    public function run(): void
    {
        $fichier = database_path('demo/donnees.json');

        if (!is_file($fichier)) {
            $this->command?->warn('database/demo/donnees.json absent : compte de demonstration ignore.');
            return;
        }

        $donnees = json_decode((string) file_get_contents($fichier), true);

        if (!is_array($donnees)) {
            $this->command?->error('database/demo/donnees.json illisible.');
            return;
        }

        $utilisateur = User::updateOrCreate(
            ['email' => self::EMAIL],
            [
                'name'     => 'Professeur',
                // Le modele User a le cast 'password' => 'hashed' : il hache tout seul
                'password' => (string) env('DEMO_PASSWORD', 'DripStudio2026'),
            ],
        );

        DB::transaction(function () use ($utilisateur, $donnees) {
            $this->vider($utilisateur->id);
            $this->profil($utilisateur->id, $donnees['profil'] ?? []);

            $vetementsParCle = $this->vetements($utilisateur->id, $donnees['vetements'] ?? []);

            $this->tenues($utilisateur->id, $donnees['tenues'] ?? [], $vetementsParCle);
        });

        $this->command?->info(sprintf(
            'Compte de demonstration pret : %d vetements, %d tenues.',
            Vetement::where('user_id', $utilisateur->id)->count(),
            Tenue::where('user_id', $utilisateur->id)->count(),
        ));
    }

    /**
     * Efface les donnees du seul compte de demonstration
     *
     * forceDelete, et non delete : le seeder doit pouvoir etre rejoue sans
     * accumuler des lignes en suppression douce. Les tenues partent avant
     * les vetements, pour que la table de liaison se vide proprement
     */
    private function vider(int $userId): void
    {
        Tenue::withTrashed()->where('user_id', $userId)->get()
            ->each(fn(Tenue $tenue) => $tenue->forceDelete());

        Vetement::withTrashed()->where('user_id', $userId)->get()
            ->each(fn(Vetement $vetement) => $vetement->forceDelete());

        Profil::where('user_id', $userId)->delete();
    }

    /** @param array<string, mixed> $donnees */
    private function profil(int $userId, array $donnees): void
    {
        Profil::create([
            'user_id'      => $userId,
            'pseudo'       => $donnees['pseudo'] ?? 'Professeur',
            'taille_haut'  => $donnees['taille_haut'] ?? null,
            'taille_bas'   => $donnees['taille_bas'] ?? null,
            'pointure'     => $donnees['pointure'] ?? null,
            'ville_defaut' => $donnees['ville_defaut'] ?? 'Paris',
            'latitude'     => $donnees['latitude'] ?? 48.8566,
            'longitude'    => $donnees['longitude'] ?? 2.3522,
        ]);
    }

    /**
     * Recree les vetements et recopie leurs photos sur le disque prive
     *
     * @param  list<array<string, mixed>> $liste
     * @return array<string, Vetement>
     */
    private function vetements(int $userId, array $liste): array
    {
        $categories = Categorie::pluck('id', 'nom');
        $parCle = [];

        foreach ($liste as $donnees) {
            $categorieId = $categories[$donnees['categorie'] ?? ''] ?? null;

            if ($categorieId === null) {
                $this->command?->warn('Categorie inconnue, vetement ignore : ' . ($donnees['nom'] ?? '?'));
                continue;
            }

            $vetement = Vetement::create([
                'user_id'             => $userId,
                'categorie_id'        => $categorieId,
                'nom'                 => $donnees['nom'],
                'couleur_hex'         => $donnees['couleur_hex'] ?? null,
                'motif'               => $donnees['motif'] ?? null,
                'temp_min'            => $donnees['temp_min'],
                'temp_max'            => $donnees['temp_max'],
                'impermeable'         => $donnees['impermeable'] ?? false,
                'coupe_vent'          => $donnees['coupe_vent'] ?? false,
                'nb_ports'            => $donnees['nb_ports'] ?? 0,
                'derniere_fois_porte' => $donnees['derniere_fois_porte'] ?? null,
            ]);

            foreach ($donnees['images'] ?? [] as $image) {
                $chemin = $this->copierPhoto($image);

                if ($chemin === null) {
                    continue;
                }

                ImageVetement::create([
                    'vetement_id'    => $vetement->id,
                    'chemin_fichier' => $chemin,
                    'type'           => $image['type'],
                ]);
            }

            $parCle[$donnees['cle']] = $vetement;
        }

        return $parCle;
    }

    /**
     * Copie une photo livree vers le disque prive, et renvoie son chemin
     *
     * @param array<string, mixed> $image
     */
    private function copierPhoto(array $image): ?string
    {
        $source = database_path('demo/photos/' . $image['fichier']);

        if (!is_file($source)) {
            $this->command?->warn('Photo absente du dossier demo : ' . $image['fichier']);
            return null;
        }

        $chemin = $image['dossier'] . '/' . $image['fichier'];

        Storage::disk('local')->put($chemin, (string) file_get_contents($source));

        return $chemin;
    }

    /**
     * Recree les tenues, leur ordre d empilement et leur historique de ports
     *
     * @param list<array<string, mixed>> $liste
     * @param array<string, Vetement>    $vetementsParCle
     */
    private function tenues(int $userId, array $liste, array $vetementsParCle): void
    {
        foreach ($liste as $donnees) {
            $tenue = Tenue::create([
                'user_id'                => $userId,
                'nom'                    => $donnees['nom'] ?? null,
                'temperature_generation' => $donnees['temperature_generation'] ?? null,
                'description_meteo'      => $donnees['description_meteo'] ?? null,
                'est_favori'             => $donnees['est_favori'] ?? false,
            ]);

            foreach ($donnees['pieces'] ?? [] as $piece) {
                $vetement = $vetementsParCle[$piece['vetement']] ?? null;

                if ($vetement === null) {
                    continue;
                }

                $tenue->vetements()->attach($vetement->id, [
                    'ordre_affichage' => $piece['ordre_affichage'] ?? 1,
                ]);
            }

            foreach ($donnees['ports'] ?? [] as $port) {
                $tenue->ports()->create([
                    'date_portee'        => $port['date_portee'],
                    'temperature_reelle' => $port['temperature_reelle'] ?? null,
                ]);
            }
        }
    }
}
