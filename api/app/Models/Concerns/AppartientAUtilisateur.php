<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

/**
 * Restreint un modele aux donnees de l utilisatrice connectee
 *
 * Pourquoi un trait plutot qu un where dans chaque controleur :
 * un where oublie une seule fois expose les donnees de tout le monde.
 * Ici la restriction est posee sur le modele, donc elle s applique a
 * toutes les requetes, y compris celles ecrites plus tard
 *
 * La portee ne s active que si quelqu un est connecte : en ligne de
 * commande, un seeder ou une commande artisan voit toute la table,
 * ce qui est le comportement attendu
 */
trait AppartientAUtilisateur
{
    protected static function bootAppartientAUtilisateur(): void
    {
        static::addGlobalScope('utilisateur', function (Builder $requete) {
            if (!Auth::hasUser()) {
                return;
            }

            // Colonne prefixee du nom de la table : sans cela, une
            // jointure sur une autre table qui a aussi user_id
            // provoquerait une erreur de colonne ambigue
            $requete->where(
                $requete->getModel()->getTable() . '.user_id',
                Auth::id(),
            );
        });

        // Filet de securite : une creation qui oublierait user_id
        // appartiendrait a personne et deviendrait invisible
        static::creating(function (Model $modele) {
            if ($modele->user_id === null && Auth::hasUser()) {
                $modele->user_id = Auth::id();
            }
        });
    }
}
