<?php

namespace App\Services;

use App\Models\Categorie;
use App\Models\Tenue;
use App\Models\Vetement;
use Illuminate\Support\Facades\DB;

/**
 * Compose une tenue adaptee a la meteo du jour
 *
 * Deux temps bien separes :
 *   proposer : compose sans rien enregistrer, on peut regenerer
 *                autant de fois qu on veut sans polluer la base de données
 *   enregistrer : ne garde que la tenue validee
 *
 *  Toutes les pièces sont choisies parmi les moins portées, pour ne pas oublier le dressing :
 *   emplacement : quelle zone du corps doit etre couverte
 *   obligatoire : une tenue sans cette zone n est pas valide
 *   couche : ordre de superposition pour l'affichage
 */
class TenueService
{
    /**
     * Compose une proposition et renvoie les pieces deja triees
     *
     * L ordre du tableau est l ordre d empilement, de la peau vers
     * l exterieur. Renvoie null si le dressing ne permet pas
     * d habiller entierement quelqu'un a cette temperature
     */
    public function proposer(float $temperature, bool $pluie = false, int $userId = 1): ?array
    {
        // Les emplacements a remplir viennent de la base de données
        $obligatoires = Categorie::where('obligatoire', true)
            ->distinct()
            ->orderBy('emplacement')
            ->pluck('emplacement')
            ->all();

        $pieces = [];
        $dejaCouverts = [];

        foreach ($obligatoires as $emplacement) {
            if (in_array($emplacement, $dejaCouverts, true)) {
                continue;
            }

            $piece = $this->choisir($emplacement, $temperature, $userId);

            // Mieux vaut ne rien proposer qu'une tenue incomplete
            if ($piece === null) {
                return null;
            }

            $pieces[] = $piece;
            $dejaCouverts[] = $emplacement;

            if ($piece->categorie->emplacement_secondaire) {
                $dejaCouverts[] = $piece->categorie->emplacement_secondaire;
            }
        }

        // La couche exterieure n est pas obligatoire, on l ajoute
        // seulement si une piece convient a la temperature
        $exterieur = $this->choisir('exterieur', $temperature, $userId, $pluie);
        if ($exterieur !== null) {
            $pieces[] = $exterieur;
        }

        // La couche donne l ordre d empilement, 1 au contact de la peau
        return collect($pieces)
            ->sortBy(fn(Vetement $v) => $v->categorie->couche)
            ->values()
            ->all();
    }

    /**
     * Enregistre une tenue validee
     *
     * L ordre du tableau d identifiants devient l ordre d affichage
     */
    public function enregistrer(
        array $vetementIds,
        float $temperature,
        ?string $descriptionMeteo = null,
        int $userId = 1,
    ): Tenue {
        return DB::transaction(function () use ($vetementIds, $temperature, $descriptionMeteo, $userId) {
            $tenue = Tenue::create([
                'user_id'                => $userId,
                'temperature_generation' => $temperature,
                'description_meteo'      => $descriptionMeteo,
                'est_favori'             => false,
            ]);

            foreach (array_values($vetementIds) as $position => $id) {
                $tenue->vetements()->attach($id, ['ordre_affichage' => $position + 1]);
            }

            return $tenue->load(['vetements.categorie', 'vetements.images']);
        });
    }

    /**
     * Choisit une piece pour un emplacement donne
     *
     * S il pleut, on cherche d abord une piece impermeable sans
     * l exiger
     */
    private function choisir(
        string $emplacement,
        float $temperature,
        int $userId,
        bool $pluie = false,
    ): ?Vetement {
        $base = fn() => Vetement::query()
            ->where('user_id', $userId)
            ->with(['categorie', 'images'])
            ->pourEmplacement($emplacement)
            ->adapteA($temperature);

        if ($pluie) {
            $impermeable = $this->parmiLesMoinsPortes($base()->impermeable());

            if ($impermeable !== null) {
                return $impermeable;
            }
        }

        return $this->parmiLesMoinsPortes($base());
    }

    /**
     * Tire au sort parmi les pieces les moins portees
     *
     * Le tri garde la priorite aux pieces oubliees, c est la demarche
     * eco-responsable.
     */
    private function parmiLesMoinsPortes($requete): ?Vetement
    {
        $candidats = $requete->oubliesDabord()->limit(8)->get();

        if ($candidats->isEmpty()) {
            return null;
        }

        $moinsPorte = $candidats->first()->nb_ports;

        return $candidats
            ->filter(fn(Vetement $v) => $v->nb_ports === $moinsPorte)
            ->random();
    }
}
