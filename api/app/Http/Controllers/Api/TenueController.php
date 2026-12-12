<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TenueResource;
use App\Http\Resources\VetementResource;
use App\Models\Profil;
use App\Models\Tenue;
use App\Services\MeteoService;
use App\Services\TenueService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Génération et enregistrement des tenues
 */
class TenueController extends Controller
{
    /**
     * GET /api/tenues?favoris=1
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $tenues = Tenue::query()
            ->where('user_id', 1)
            ->with(['vetements.categorie', 'vetements.images'])
            ->when(
                $request->boolean('favoris'),
                fn($query) => $query->favorites()
            )
            ->latest()
            ->get();

        return TenueResource::collection($tenues);
    }

    /**
     * GET /api/tenues/{tenue}
     */
    public function show(int $tenue): JsonResponse
    {
        $piece = Tenue::query()
            ->where('user_id', 1)
            ->with(['vetements.categorie', 'vetements.images'])
            ->findOrFail($tenue);

        return (new TenueResource($piece))->response();
    }

    /**
     * PATCH /api/tenues/{tenue}/favori
     */
    public function favori(Request $request, int $tenue): JsonResponse
    {
        $donnees = $request->validate([
            'est_favori' => ['required', 'boolean'],
        ]);

        $piece = Tenue::query()
            ->where('user_id', 1)
            ->findOrFail($tenue);

        $piece->update([
            'est_favori' => $donnees['est_favori'],
        ]);

        $piece->load(['vetements.categorie', 'vetements.images']);

        return (new TenueResource($piece))->response();
    }
    
    /**
     * POST /api/tenues/generer
     *
     * Propose une tenue sans rien enregistrer. On peut appeler cette
     * route autant de fois que voulu, c est le bouton Regenerer
     */
    public function generer(
        Request $request,
        MeteoService $meteo,
        TenueService $tenues,
    ): JsonResponse {
        $donnees = $request->validate([
            'latitude'  => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
        ]);

        $profil = Profil::where('user_id', 1)->first();
        $latitude  = $donnees['latitude']  ?? $profil?->latitude;
        $longitude = $donnees['longitude'] ?? $profil?->longitude;

        if ($latitude === null || $longitude === null) {
            return response()->json(['message' => 'Aucune position disponible'], 422);
        }

        $releve = $meteo->pour((float) $latitude, (float) $longitude);

        if ($releve === null) {
            return response()->json(['message' => 'Service météo indisponible'], 503);
        }

        $pieces = $tenues->proposer(
            temperature: $releve['temperature'],
            pluie: $releve['pluie'],
        );

        if ($pieces === null) {
            return response()->json([
                'message' => 'Pas assez de vêtements adaptés à ' . $releve['temperature'] . ' °C',
                'meteo'   => $releve,
            ], 422);
        }

        return response()->json(
            [
                'data' => [
                    // L ordre du tableau est l ordre d empilement
                    'pieces'   => VetementResource::collection(collect($pieces)),
                    'contexte' => [
                        'temperature' => $releve['temperature'],
                        'description' => $releve['description'],
                    ],
                ],
                'meteo' => $releve,
            ],
            200,
            [],
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES,
        );
    }

    /**
     * POST /api/tenues
     *
     * Enregistre une tenue validée
     */
    public function store(Request $request, TenueService $tenues): JsonResponse
    {
        $donnees = $request->validate([
            'vetement_ids'      => ['required', 'array', 'min:1'],
            'vetement_ids.*'    => ['integer', 'exists:vetements,id'],
            'temperature'       => ['required', 'numeric', 'between:-50,60'],
            'description_meteo' => ['nullable', 'string', 'max:100'],
        ], [
            'vetement_ids.required' => 'La tenue doit contenir au moins une pièce.',
            'vetement_ids.*.exists' => 'Un des vêtements de la tenue n\'existe pas.',
        ]);

        $tenue = $tenues->enregistrer(
            vetementIds: $donnees['vetement_ids'],
            temperature: (float) $donnees['temperature'],
            descriptionMeteo: $donnees['description_meteo'] ?? null,
        );

        return response()->json(
            ['data' => new TenueResource($tenue)],
            201,
            [],
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES,
        );
    }
}
