<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreVetementRequest;
use App\Http\Requests\UpdateVetementRequest;
use App\Http\Resources\VetementResource;
use App\Models\Vetement;
use App\Services\DetourageService;
use App\Services\ScanVetementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;


/**
 * Gestion des vêtements du dressing
 */
class VetementController extends Controller
{
    /** Dossier des détourages en attente de validation */
    private const DOSSIER_TEMPORAIRE = 'detourages-temp';

    /** Dossier des détourages rattachés à un vêtement */
    private const DOSSIER_DEFINITIF = 'detourees';

    /**
     * Nom de fichier lisible, du type jean-droit-8f3k2a.jpg
     *
     * Les six caracteres aleatoires evitent que deux pieces du meme nom
     * s ecrasent, et gardent un nom impossible a deviner
     */
    private function nomFichier(string $nom, string $extension): string
    {
        $base = Str::slug($nom) ?: 'vetement';

        return $base . '-' . Str::lower(Str::random(6)) . '.' . $extension;
    }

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
                // Filtrer puis trier : oubliesDabord ne fait que trier
                fn($query) => $query->oubliees()->oubliesDabord(),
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
            ->with(['images'])
            ->findOrFail($vetement);

        $donnees = $request->validated();
        $nouveauChemin = $request->hasFile('photo')
            ? $request->file('photo')->storeAs(
                'vetements',
                $this->nomFichier($donnees['nom'] ?? $piece->nom, $request->file('photo')->extension()),
                'local',
            )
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
                    /**
                     * On retire aussi la version détourée
                     */
                    $anciensChemins = $piece->images()
                        ->whereIn('type', ['originale', 'detouree'])
                        ->pluck('chemin_fichier')
                        ->all();

                    $piece->images()
                        ->whereIn('type', ['originale', 'detouree'])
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
                Storage::disk('local')->delete($nouveauChemin);
            }

            throw $e;
        }

        foreach ($anciensChemins as $ancienChemin) {
            Storage::disk('local')->delete($ancienChemin);
        }

        return (new VetementResource($piece))->response();
    }

    /**
     * DELETE /api/vetements/{vetement}
     */
    public function destroy(int $vetement): JsonResponse
    {
        $piece = Vetement::query()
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

        // La photo est enregistrée avant la transaction
        $photo = $request->file('photo');
        $chemin = $photo->storeAs('vetements', $this->nomFichier($donnees['nom'], $photo->extension()), 'local');

        // Le détourage a été calculé pendant l'analyse
        $cheminDetoure = $this->recupererDetourage($donnees['jeton_detourage'] ?? null, $donnees['nom']);

        try {
            $vetement = DB::transaction(function () use ($donnees, $chemin, $cheminDetoure) {

                $vetement = Vetement::create([
                    'user_id'      => Auth::id(),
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

                // On garde toujours l'originale meme si le detourgae a echoue
                if ($cheminDetoure !== null) {
                    $vetement->images()->create([
                        'chemin_fichier' => $cheminDetoure,
                        'type'           => 'detouree',
                    ]);
                }

                return $vetement;
            });
        } catch (\Throwable $e) {
            // transaction a tout annulé, mais les
            // fichiers sont déjà sur le disque, on les supprime pour ne pas
            // accumuler de fichiers orphelins
            Storage::disk('local')->delete($chemin);

            if ($cheminDetoure !== null) {
                Storage::disk('local')->delete($cheminDetoure);
            }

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
     * Reçoit une photo, renvoie des valeurs préremplies pour le
     * formulaire et une version détourée. Aucun vêtement n'est créé,
     * le détourage attend dans un dossier temporaire
     */
    public function analyser(
        Request $request,
        ScanVetementService $scan,
        DetourageService $detourage,
    ): JsonResponse {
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

        $photo = $request->file('photo');

        $analyse = $scan->analyser($photo);

        // getRealPath donne le fichier temporaire de l'envoi : à ce
        // stade la photo n'est pas encore rangée dans le dressing
        $png = $detourage->pour($photo->getRealPath());

        return response()->json(
            ['data' => array_merge($analyse, [
                'detourage' => $this->rangerDetourage($png),
            ])],
            200,
            [],
            // Laisse les accents tels quels au lieu de les écrire \u00e9,
            // et n'échappe pas les barres obliques des URL
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES,
        );
    }

    // Détourage

    /**
     * Range le PNG détouré et décrit le résultat pour le mobile
     */
    private function rangerDetourage(?string $png): array
    {
        if ($png === null) {
            return ['reussi' => false, 'url' => null, 'jeton' => null];
        }

        $this->nettoyerDetouragesAbandonnes();

        $jeton = Str::random(40);
        $chemin = self::DOSSIER_TEMPORAIRE . "/{$jeton}.png";

        Storage::disk('local')->put($chemin, $png);

        return [
            'reussi' => true,
            // Le disque prive n a pas d URL : l apercu passe par une
            // route protegee, comme les photos definitives
            'url' => route('detourages.show', ['jeton' => $jeton]),
            'jeton' => $jeton,
        ];
    }

    /**
     * Déplace un détourage du dossier temporaire vers le définitif
     *
     * Renvoie null si le jeton est absent ou si le fichier n'existe
     * plus : l'enregistrement se poursuit alors avec la seule photo
     * d'origine, plutôt que d'échouer
     */
    private function recupererDetourage(?string $jeton, string $nom): ?string
    {
        if ($jeton === null) {
            return null;
        }

        $temporaire = self::DOSSIER_TEMPORAIRE . "/{$jeton}.png";

        if (!Storage::disk('local')->exists($temporaire)) {
            return null;
        }

        $definitif = self::DOSSIER_DEFINITIF . '/' . $this->nomFichier($nom, 'png');
        Storage::disk('local')->move($temporaire, $definitif);

        return $definitif;
    }

    /**
     * Supprime les détourages jamais validés
     *
     * Chaque photo analysée puis abandonnée laisse un PNG de 700 Ko
     */
    private function nettoyerDetouragesAbandonnes(): void
    {
        $disque = Storage::disk('local');
        $limite = now()->subHours(2)->getTimestamp();

        foreach ($disque->files(self::DOSSIER_TEMPORAIRE) as $fichier) {
            if ($disque->lastModified($fichier) < $limite) {
                $disque->delete($fichier);
            }
        }
    }
}
