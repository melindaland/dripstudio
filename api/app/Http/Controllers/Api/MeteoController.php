<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Profil;
use App\Services\MeteoService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * Météo du jour pour l'écran d'accueil
 */
class MeteoController extends Controller
{
    /**
     * GET /api/meteo?latitude=47.63&longitude=6.86
     *
     * Si aucune position n'est fournie, on reprend la dernière connue
     * du profil : la géolocalisation peut être refusée ou indisponible,
     * et l'application doit tout de même proposer une tenue
     */
    public function index(Request $request, MeteoService $meteo): JsonResponse
    {
        $donnees = $request->validate([
            'latitude'  => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
        ]);

        $profil = Profil::firstOrCreate(['user_id' => Auth::id()]);

        $latitude  = $donnees['latitude']  ?? $profil->latitude;
        $longitude = $donnees['longitude'] ?? $profil->longitude;

        if ($latitude === null || $longitude === null) {
            return response()->json([
                'message' => 'Aucune position disponible',
            ], 422);
        }

        // On mémorise la position pour les fois où le GPS sera muet
        if (isset($donnees['latitude'], $donnees['longitude'])) {
            $profil->update([
                'latitude'  => $donnees['latitude'],
                'longitude' => $donnees['longitude'],
            ]);
        }

        $releve = $meteo->pour((float) $latitude, (float) $longitude);

        if ($releve === null) {
            return response()->json([
                'message' => 'Service météo indisponible',
            ], 503);
        }

        return response()->json(
            ['data' => $releve],
            200,
            [],
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES,
        );
    }
}
