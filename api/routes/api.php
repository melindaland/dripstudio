<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategorieController;
use App\Http\Controllers\Api\ImageVetementController;
use App\Http\Controllers\Api\MeteoController;
use App\Http\Controllers\Api\ProfilController;
use App\Http\Controllers\Api\TenueController;
use App\Http\Controllers\Api\VetementController;
use Illuminate\Support\Facades\Route;

/**
 * Routes de l API DripStudio
 * Toutes les routes de ce fichier sont prefixees par /api
 */

// Public

/**
 * Route de diagnostic, pour verifier depuis le telephone qu il joint
 * bien l ordi sur le reseau Wi-Fi
 */
Route::get('/ping', fn() => [
    'statut'      => 'ok',
    'application' => 'DripStudio',
    'heure'       => now()->toIso8601String(),
]);

/**
 * Deux limites differentes, pour deux risques differents
 *
 * L inscription n est pas une cible d attaque par force brute : on la
 * limite seulement pour empecher la creation massive de comptes
 *
 * La connexion, elle, est LA cible : cinq essais par minute rendent
 * impraticable l essai systematique de mots de passe
 *
 * Le compteur est range dans le cache. En developpement,
 * php artisan cache:clear le remet a zero
 */
Route::post('/inscription', [AuthController::class, 'inscrire'])->middleware('throttle:10,1');
Route::post('/connexion', [AuthController::class, 'connecter'])->middleware('throttle:5,1');

// Connexion requise

/**
 * Tout le reste exige un jeton Sanctum valide
 *
 * Le groupe est volontairement large : une route ajoutee plus tard
 * au mauvais endroit serait publique sans que personne ne le voie.
 * Ici, il faut sortir explicitement du groupe pour rendre une route
 * accessible sans compte
 */
Route::middleware('auth:sanctum')->group(function () {

    Route::post('/deconnexion', [AuthController::class, 'deconnecter']);
    Route::get('/moi', [AuthController::class, 'moi']);

    Route::get('/categories', [CategorieController::class, 'index']);

    Route::get('/meteo', [MeteoController::class, 'index']);

    Route::post('/tenues/generer', [TenueController::class, 'generer']);
    Route::post('/tenues', [TenueController::class, 'store']);
    Route::get('/tenues', [TenueController::class, 'index']);
    Route::get('/tenues/{tenue}', [TenueController::class, 'show']);
    Route::patch('/tenues/{tenue}/favori', [TenueController::class, 'favori']);
    Route::post('/tenues/{tenue}/porter', [TenueController::class, 'porter']);
    Route::delete('/tenues/{tenue}', [TenueController::class, 'destroy']);

    Route::post('/vetements/analyser', [VetementController::class, 'analyser'])->middleware('throttle:10,1');
    Route::get('/vetements',  [VetementController::class, 'index']);
    Route::post('/vetements', [VetementController::class, 'store']);
    Route::get('/vetements/{vetement}', [VetementController::class, 'show']);
    Route::patch('/vetements/{vetement}', [VetementController::class, 'update']);
    Route::delete('/vetements/{vetement}', [VetementController::class, 'destroy']);

    /**
     * Les photos passent par Laravel, plus par le lien public
     * Le nom de la route sert a construire photo_url
     */
    Route::get('/images/{image}', [ImageVetementController::class, 'show'])->name('images.show');

    Route::get('/detourages/{jeton}', [ImageVetementController::class, 'detourageTemporaire'])->name('detourages.show');

    Route::get('/profil', [ProfilController::class, 'show']);
    Route::patch('/profil', [ProfilController::class, 'update']);
});
