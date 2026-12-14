<?php

namespace App\Services;

use App\Models\Categorie;
use App\Models\Tenue;
use App\Models\Vetement;
use Illuminate\Support\Facades\Auth;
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
     * Compose une proposition adaptée à la météo, sans l'enregistrer.
     *
     * Une pièce imposée reste dans la proposition même si sa plage de
     * température ne correspond pas. Les autres pièces complètent les
     * emplacements obligatoires et sont choisies selon la météo.
     */
    public function proposer(
        float $temperature,
        bool $pluie = false,
        bool $vent = false,
        ?Vetement $vetementForce = null,
    ): ?array {
        $obligatoires = Categorie::where('obligatoire', true)
            ->distinct()
            ->orderBy('emplacement')
            ->pluck('emplacement')
            ->all();

        $pieces = [];
        $dejaCouverts = [];
        $idsDejaChoisis = [];

        if ($vetementForce !== null) {
            $vetementForce->loadMissing(['categorie', 'images']);
            $pieces[] = $vetementForce;
            $idsDejaChoisis[] = $vetementForce->id;

            if ($vetementForce->categorie !== null) {
                $dejaCouverts[] = $vetementForce->categorie->emplacement;
                if ($vetementForce->categorie->emplacement_secondaire) {
                    $dejaCouverts[] = $vetementForce->categorie->emplacement_secondaire;
                }
            }
        }

        foreach ($obligatoires as $emplacement) {
            if (in_array($emplacement, $dejaCouverts, true)) {
                continue;
            }

            $piece = $this->choisir(
                $emplacement,
                $temperature,
                idsExclus: $idsDejaChoisis,
            );

            if ($piece === null) {
                return null;
            }

            $pieces[] = $piece;
            $idsDejaChoisis[] = $piece->id;
            $dejaCouverts[] = $emplacement;

            if ($piece->categorie->emplacement_secondaire) {
                $dejaCouverts[] = $piece->categorie->emplacement_secondaire;
            }
        }

        if (!in_array('exterieur', $dejaCouverts, true)) {
            $exterieur = $this->choisir(
                'exterieur',
                $temperature,
                pluie: $pluie,
                vent: $vent,
                idsExclus: $idsDejaChoisis,
            );

            if ($exterieur !== null) {
                $pieces[] = $exterieur;
            }
        }

        return collect($pieces)
            ->sortBy(fn(Vetement $vetement) => $vetement->categorie->couche)
            ->values()
            ->all();
    }

    /**
     * Enregistre une tenue validee
     *
     * L ordre du tableau d identifiants devient l ordre d affichage
     *
     * Une tenue faite exactement des memes pieces est renvoyee telle
     * quelle au lieu d etre recreee : le meme look genere deux fois,
     * ou enregistre depuis l accueil puis depuis la generation, ne doit
     * pas apparaitre deux fois dans la liste. L appelante distingue les
     * deux cas avec wasRecentlyCreated
     */
    public function enregistrer(
        array $vetementIds,
        float $temperature,
        ?string $descriptionMeteo = null,
    ): Tenue {
        return DB::transaction(function () use ($vetementIds, $temperature, $descriptionMeteo) {
            $ids = array_values(array_unique(array_map('intval', $vetementIds)));

            $identique = $this->tenueAvecExactement($ids);

            if ($identique !== null) {
                return $identique->load(['vetements.categorie', 'vetements.images']);
            }

            $tenue = Tenue::create([
                'user_id'                => Auth::id(),
                'temperature_generation' => $temperature,
                'description_meteo'      => $descriptionMeteo,
                'est_favori'             => false,
            ]);

            foreach ($ids as $position => $id) {
                $tenue->vetements()->attach($id, ['ordre_affichage' => $position + 1]);
            }

            return $tenue->load(['vetements.categorie', 'vetements.images']);
        });
    }

    /**
     * Tenue de l utilisatrice composee exactement de ces pieces
     *
     * L ordre d empilement ne compte pas : deux tenues faites des memes
     * pieces sont la meme tenue, quel que soit l ordre d affichage
     *
     * withTrashed dans les deux sous-requetes : une piece retiree du
     * dressing reste rattachee aux tenues qui la contenaient. Sans cela
     * elle ne serait pas comptee, et une tenue de trois pieces dont une
     * supprimee passerait pour une tenue de deux pieces
     *
     * Une tenue deja supprimee ne compte pas : la portee SoftDeletes
     * l ecarte, donc reenregistrer un look efface en cree bien un neuf
     */
    private function tenueAvecExactement(array $ids): ?Tenue
    {
        return Tenue::query()
            ->whereHas(
                'vetements',
                fn($requete) => $requete->withTrashed()->whereIn('vetements.id', $ids),
                '=',
                count($ids),
            )
            ->whereDoesntHave(
                'vetements',
                fn($requete) => $requete->withTrashed()->whereNotIn('vetements.id', $ids),
            )
            ->first();
    }

    /**
     * Choisit une piece pour un emplacement donne
     *
     * S il pleut, on cherche d abord une piece impermeable, et s il
     * vente une piece coupe-vent, sans jamais les exiger
     */
    private function choisir(
        string $emplacement,
        float $temperature,
        bool $pluie = false,
        bool $vent = false,
        array $idsExclus = [],
    ): ?Vetement {
        $base = fn() => Vetement::query()
            ->when($idsExclus !== [], fn($query) => $query->whereNotIn('id', $idsExclus))
            ->with(['categorie', 'images'])
            ->pourEmplacement($emplacement)
            ->adapteA($temperature);

        if ($pluie) {
            $impermeable = $this->parmiLesMoinsPortes($base()->impermeable());

            if ($impermeable !== null) {
                return $impermeable;
            }
        }

        if ($vent) {
            $coupeVent = $this->parmiLesMoinsPortes($base()->coupeVent());

            if ($coupeVent !== null) {
                return $coupeVent;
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
