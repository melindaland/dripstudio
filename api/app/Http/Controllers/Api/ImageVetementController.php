<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ImageVetement;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Sert les photos de vetements, une par une
 *
 * Les fichiers ne sont plus sur le disque public : ils ne sont donc
 * accessibles que par cette route, derriere auth:sanctum
 */
class ImageVetementController extends Controller
{
    /**
     * GET /api/images/{image}
     */
    public function show(int $image): StreamedResponse
    {
        /**
         * whereHas porte toute la verification d appartenance
         */
        $photo = ImageVetement::query()
            ->whereHas('vetement')
            ->findOrFail($image);

        /** @var \Illuminate\Filesystem\FilesystemAdapter $disque */
        $disque = Storage::disk('local');

        abort_unless($disque->exists($photo->chemin_fichier), 404);

        return $disque->response($photo->chemin_fichier, null, [
            // private interdit aux proxies de garder une copie,
            // la photo ne concerne qu une personne
            'Cache-Control' => 'private, max-age=86400',
        ]);
    }

    /**
     * GET /api/detourages/{jeton}
     */
    public function detourageTemporaire(string $jeton): StreamedResponse
    {
        /**
         * Le jeton vient de l URL, donc de l exterieur
         *
         * Sans ce controle, un jeton contenant ../ permettrait de
         * lire n importe quel fichier du serveur
         */
        abort_unless(preg_match('/^[A-Za-z0-9]{40}$/', $jeton) === 1, 404);

        /** @var \Illuminate\Filesystem\FilesystemAdapter $disque */
        $disque = Storage::disk('local');
        $chemin = "detourages-temp/{$jeton}.png";

        abort_unless($disque->exists($chemin), 404);

        return $disque->response($chemin, null, [
            'Cache-Control' => 'private, max-age=600',
        ]);
    }
}
