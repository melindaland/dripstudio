<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreVetementRequest;
use App\Http\Requests\UpdateVetementRequest;
use App\Http\Resources\VetementResource;
use App\Models\Vetement;
use App\Services\ScanVetementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;


/**
 * Gestion des vêtements du dressing
 */
class VetementController extends Controller
{
    /**
     * GET /api/vetements
     * GET /api/vetements?categorie_id=3
     * GET /api/vetements?emplacement=haut
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $filtres = $request->validate([
            'categorie_id' => ['sometimes', 'integer', 'exists:categories,id'],
            'emplacement' => [
                'sometimes',
                'string',
                'in:haut,bas,pieds,exterieur,accessoire',
            ],
            'oubliees' => ['sometimes', 'boolean'],
            'limit' => ['sometimes', 'integer', 'between:1,50'],
        ]);

        $vetements = Vetement::query()
            ->with(['categorie', 'images'])
            ->when(
                isset($filtres['categorie_id']),
                fn($query) => $query->where('categorie_id', $filtres['categorie_id'])
            )
            ->when(
                isset($filtres['emplacement']),
                fn($query) => $query->pourEmplacement($filtres['emplacement'])
            )
            ->when(
                $filtres['oubliees'] ?? false,
                fn($query) => $query->oubliesDabord(),
                fn($query) => $query->latest()
            )
            ->when(
                isset($filtres['limit']),
                fn($query) => $query->limit($filtres['limit'])
            )
            ->get();

        return VetementResource::collection($vetements);
    }

    /**
     * GET /api/vetements/{vetement}
     */
    public function show(int $vetement): JsonResponse
    {
        $piece = Vetement::query()
            ->where('user_id', 1)
            ->with(['categorie', 'images'])
            ->findOrFail($vetement);

        return (new VetementResource($piece))->response();
    }

    /**
     * PATCH /api/vetements/{vetement}
     */
    public function update(UpdateVetementRequest $request, int $vetement): JsonResponse
    {
        $piece = Vetement::query()
            ->where('user_id', 1)
            ->with(['images'])
            ->findOrFail($vetement);

        $donnees = $request->validated();
        $nouveauChemin = $request->hasFile('photo')
            ? $request->file('photo')->store('vetements', 'public')
            : null;

        try {
            [$piece, $anciensChemins] = DB::transaction(function () use ($piece, $donnees, $nouveauChemin) {
                $champs = collect($donnees)->except('photo')->all();

                if ($champs !== []) {
                    $piece->fill($champs);
                    $piece->save();
                }

                $anciensChemins = [];

                if ($nouveauChemin !== null) {
                    $anciensChemins = $piece->images()
                        ->where('type', 'originale')
                        ->pluck('chemin_fichier')
                        ->all();

                    $piece->images()
                        ->where('type', 'originale')
                        ->delete();

                    $piece->images()->create([
                        'chemin_fichier' => $nouveauChemin,
                        'type' => 'originale',
                    ]);
                }

                return [
                    $piece->load(['categorie', 'images']),
                    $anciensChemins,
                ];
            });
        } catch (\Throwable $e) {
            if ($nouveauChemin !== null) {
                Storage::disk('public')->delete($nouveauChemin);
            }

            throw $e;
        }

        foreach ($anciensChemins as $ancienChemin) {
            Storage::disk('public')->delete($ancienChemin);
        }

        return (new VetementResource($piece))->response();
    }

    /**
     * DELETE /api/vetements/{vetement}
     */
    public function destroy(int $vetement): JsonResponse
    {
        $piece = Vetement::query()
            ->where('user_id', 1)
            ->findOrFail($vetement);

        $piece->delete();

        return response()->json([
            'message' => 'Vêtement retiré du dressing.',
        ]);
    }

    /**
     * POST /api/vetements
     *
     * Reçoit les informations du vêtement et sa photo
     */
    public function store(StoreVetementRequest $request): JsonResponse
    {
        // Les données sont déjà validées par StoreVetementRequest
        $donnees = $request->validated();

        // La photo est enregistrée avant la transaction : écrire un fichier
        // sur le disque n'est pas annulable par une transaction SQL
        $chemin = $request->file('photo')->store('vetements', 'public');

        try {
            $vetement = DB::transaction(function () use ($donnees, $chemin) {

                $vetement = Vetement::create([
                    // L'application est mono-utilisateur pour l'instant
                    'user_id'      => 1,
                    'categorie_id' => $donnees['categorie_id'],
                    'nom'          => $donnees['nom'],
                    'couleur_hex'  => $donnees['couleur_hex'] ?? null,
                    'motif'        => $donnees['motif'] ?? null,
                    'temp_min'     => $donnees['temp_min'],
                    'temp_max'     => $donnees['temp_max'],
                    'impermeable'  => $donnees['impermeable'] ?? false,
                    'coupe_vent'   => $donnees['coupe_vent'] ?? false,
                ]);

                // Grâce à la relation, Laravel remplit vetement_id tout seul
                $vetement->images()->create([
                    'chemin_fichier' => $chemin,
                    'type'           => 'originale',
                ]);

                return $vetement;
            });
        } catch (\Throwable $e) {
            // La base a échoué et la transaction a tout annulé, mais la
            // photo est déjà sur le disque, on la supprime pour ne pas
            // accumuler de fichiers orphelins
            Storage::disk('public')->delete($chemin);
            throw $e;
        }

        // 201 = "Created", le code correct après une création réussie
        return (new VetementResource($vetement->load(['categorie', 'images'])))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * POST /api/vetements/analyser
     *
     * Reçoit une photo et renvoie des valeurs préremplies pour le
     * formulaire. Rien n'est enregistré, on analyse seulement
     */
    public function analyser(Request $request, ScanVetementService $scan): JsonResponse
    {
        // Le scan dépend d'un service externe, la limite par défaut
        // de 30 secondes de PHP est trop courte
        set_time_limit(60);

        $request->validate([
            'photo' => [
                'required',
                'file',
                'mimetypes:image/jpeg,image/png,image/webp,image/heic,image/heif',
                'max:8192',
            ],
        ]);

        return response()->json(
            ['data' => $scan->analyser($request->file('photo'))],
            200,
            [],
            // Laisse les accents tels quels au lieu de les écrire \u00e9,
            // et n'échappe pas les barres obliques des URL
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES,
        );
    }
}
