<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Profil;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\Request;

/** Profil de l utilisatrice : mensurations, ville et derniere position connue */
class ProfilController extends Controller
{
    /**
     * GET /api/profil
     */
    public function show(): JsonResponse
    {
        $profil = Profil::firstOrCreate(['user_id' => Auth::id()]);

        return $this->reponse($profil);
    }

    /**
     * PATCH /api/profil
     */
    public function update(Request $request): JsonResponse
    {
        $donnees = $request->validate([
            'pseudo'      => ['sometimes', 'nullable', 'string', 'max:50'],
            'taille_haut' => ['sometimes', 'nullable', 'string', 'max:10'],
            'taille_bas'  => ['sometimes', 'nullable', 'string', 'max:10'],
            'pointure'    => ['sometimes', 'nullable', 'integer', 'between:20,60'],
            'ville_defaut' => ['sometimes', 'nullable', 'string', 'max:100'],
            'latitude'    => ['sometimes', 'nullable', 'numeric', 'between:-90,90'],
            'longitude'   => ['sometimes', 'nullable', 'numeric', 'between:-180,180'],
        ]);

        $profil = Profil::firstOrCreate(['user_id' => Auth::id()]);
        $profil->fill($donnees)->save();

        return $this->reponse($profil->fresh());
    }

    private function reponse(Profil $profil): JsonResponse
    {
        return response()->json([
            'data' => [
                'pseudo'       => $profil->pseudo,
                'taille_haut'  => $profil->taille_haut,
                'taille_bas'   => $profil->taille_bas,
                'pointure'     => $profil->pointure,
                'ville_defaut' => $profil->ville_defaut,
                'latitude'     => $profil->latitude,
                'longitude'    => $profil->longitude,
            ],
        ]);
    }
}
