<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TenueResource;
use App\Http\Resources\VetementResource;
use App\Models\Profil;
use App\Models\Tenue;
use App\Models\Vetement;
use App\Services\MeteoService;
use App\Services\TenueService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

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
            ->with(['vetements.categorie', 'vetements.images'])
            ->withCount('ports')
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
            ->with(['vetements.categorie', 'vetements.images'])
            ->withCount('ports')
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
            ->findOrFail($tenue);

        $piece->update([
            'est_favori' => $donnees['est_favori'],
        ]);

        $piece->load(['vetements.categorie', 'vetements.images'])->loadCount('ports');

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
            'vetement_id' => ['sometimes', 'nullable', 'integer', 'min:1'],
        ]);

        $vetementForce = null;
        if (!empty($donnees['vetement_id'])) {
            $vetementForce = Vetement::query()
                ->with(['categorie', 'images'])
                ->find($donnees['vetement_id']);

            if ($vetementForce === null) {
                return response()->json(['message' => 'Vêtement introuvable.'], 404);
            }
        }

        // firstOrCreate : une nouvelle utilisatrice n a pas encore de profil
        $profil = Profil::firstOrCreate(['user_id' => Auth::id()]);
        $latitude  = $donnees['latitude']  ?? $profil->latitude;
        $longitude = $donnees['longitude'] ?? $profil->longitude;

        if ($latitude === null || $longitude === null) {
            return response()->json(['message' => 'Aucune position disponible'], 422);
        }

        $releve = $meteo->pour((float) $latitude, (float) $longitude);

        if ($releve === null) {
            return response()->json(['message' => 'Service météo indisponible'], 503);
        }

        $pieces = $tenues->proposer(
            temperature: $releve['temperature'],
            // Pluie maintenant, ou probable dans la journee : on part pour la journee
            pluie: $releve['pluie'] || $releve['pluie_probabilite'] >= 50,
            // Au-dela de 30 km/h, une piece coupe-vent passe en premier
            vent: $releve['vent'] >= 30,
            vetementForce: $vetementForce,
        );

        if ($pieces === null) {
            return response()->json([
                'message' => 'Pas assez de vêtements adaptés à ' . $releve['temperature'] . ' °C',
                'meteo'   => $releve,
            ], 422);
        }

        $avertissement = null;
        if (
            $vetementForce !== null
            && (
                $releve['temperature'] < $vetementForce->temp_min
                || $releve['temperature'] > $vetementForce->temp_max
            )
        ) {
            $avertissement = sprintf(
                'La pièce choisie est prévue pour %d à %d °C, mais il fait %.0f °C. Elle est conservée dans la tenue.',
                $vetementForce->temp_min,
                $vetementForce->temp_max,
                $releve['temperature'],
            );
        }

        return response()->json(
            [
                'data' => [
                    // L'ordre du tableau est l'ordre d'empilement.
                    'pieces' => VetementResource::collection(collect($pieces)),
                    'contexte' => [
                        'temperature' => $releve['temperature'],
                        'description' => $releve['description'],
                    ],
                    'avertissement' => $avertissement,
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
            /**
             * la portee AppartientAUtilisateur ne s applique pas et le
             * vetement d une autre personne serait accepte
             */
            'vetement_ids.*'    => [
                'integer',
                'distinct',
                Rule::exists('vetements', 'id')->where('user_id', Auth::id()),
            ],
            'temperature'       => ['required', 'numeric', 'between:-50,60'],
            'description_meteo' => ['nullable', 'string', 'max:100'],
        ], [
            'vetement_ids.required' => 'La tenue doit contenir au moins une pièce.',
            'vetement_ids.*.exists' => 'Un des vêtements de la tenue n\'existe pas.',
            'vetement_ids.*.distinct' => 'Une même pièce ne peut pas figurer deux fois dans la tenue.',
        ]);

        $tenue = $tenues->enregistrer(
            vetementIds: $donnees['vetement_ids'],
            temperature: (float) $donnees['temperature'],
            descriptionMeteo: $donnees['description_meteo'] ?? null,
        );

        $tenue->loadCount('ports');

        // 201 pour une creation, 200 quand la tenue existait deja a l identique
        return response()->json(
            ['data' => new TenueResource($tenue)],
            $tenue->wasRecentlyCreated ? 201 : 200,
            [],
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES,
        );
    }

    /**
     * DELETE /api/tenues/{tenue}
     *
     * Suppression douce : la tenue sort des listes, mais les ports
     * gardent l historique et les pieces restent dans le dressing
     */
    public function destroy(int $tenue): JsonResponse
    {
        $piece = Tenue::query()
            ->findOrFail($tenue);

        $piece->delete();

        return response()->json([
            'message' => 'Tenue supprimée.',
        ]);
    }

    /**
     * POST /api/tenues/{tenue}/porter
     */
    public function porter(Request $request, int $tenue): JsonResponse
    {
        $donnees = $request->validate([
            'temperature_reelle' => ['nullable', 'numeric', 'between:-50,60'],
        ]);

        $date = today()->toDateString();

        [$port, $nouveauPort] = DB::transaction(function () use ($tenue, $date, $donnees) {
            $piece = Tenue::query()
                ->with('vetements')
                ->findOrFail($tenue);

            $port = $piece->ports()->firstOrCreate(
                ['date_portee' => $date],
                ['temperature_reelle' => $donnees['temperature_reelle'] ?? null]
            );

            $nouveauPort = $port->wasRecentlyCreated;

            if ($nouveauPort) {
                foreach ($piece->vetements as $vetement) {
                    $vetement->increment('nb_ports');
                    $vetement->update(['derniere_fois_porte' => $date]);
                }
            }

            return [$port, $nouveauPort];
        });

        return response()->json([
            'data' => [
                'id' => $port->id,
                'tenue_id' => $tenue,
                'date_portee' => $port->date_portee->toDateString(),
                'temperature_reelle' => $port->temperature_reelle,
                'nouveau_port' => $nouveauPort,
            ],
        ], $nouveauPort ? 201 : 200);
    }
}
