<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\ResoutLaMeteo;
use App\Http\Controllers\Controller;
use App\Services\MeteoService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Météo du jour pour l'écran d'accueil
 */
class MeteoController extends Controller
{
    use ResoutLaMeteo;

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

        $releve = $this->releveMeteo($donnees, $meteo, memoriserLaPosition: true);

        if ($releve instanceof JsonResponse) {
            return $releve;
        }

        return response()->json(
            ['data' => $releve],
            200,
            [],
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES,
        );
    }
}
