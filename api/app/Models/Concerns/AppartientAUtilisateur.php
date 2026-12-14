<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

/**
 * Restreint un modele aux donnees de l utilisatrice connectee
 *
 * Ce trait n a de sens que sur un modele Eloquent, dont il appelle les
 * methodes statiques. Rien dans un trait ne permet a un analyseur de le
 * deviner : les deux annotations ci-dessous le lui disent
 *
 * @mixin Model
 *
 * @method static void addGlobalScope(string $scope, \Closure $implementation)
 * @method static void creating(\Closure $rappel)
 */
trait AppartientAUtilisateur
{
    protected static function bootAppartientAUtilisateur(): void
    {
        static::addGlobalScope('utilisateur', function (Builder $requete) {
            if (!Auth::hasUser()) {
                return;
            }

            // Colonne prefixee du nom de la table
            $requete->where(
                $requete->getModel()->getTable() . '.user_id',
                Auth::id(),
            );
        });

        // Filet de securite : une creation qui oublierait user_id
        static::creating(function (Model $modele) {
            if ($modele->user_id === null && Auth::hasUser()) {
                $modele->user_id = Auth::id();
            }
        });
    }
}
