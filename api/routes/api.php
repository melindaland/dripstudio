<?php

use App\Http\Controllers\Api\CategorieController;
use App\Http\Controllers\Api\MeteoController;
use App\Http\Controllers\Api\TenueController;
use App\Http\Controllers\Api\VetementController;
use App\Http\Controllers\Api\ProfilController;
use Illuminate\Support\Facades\Route;

/**
 * Routes de l API DripStudio
 * Toutes les routes de ce fichier sont prefixees par /api
 */

/**
 * Route de diagnostic, pour verifier depuis le telephone qu il joint
 * bien l ordi sur le reseau Wi-Fi
 */
Route::get('/ping', fn() => [
    'statut'      => 'ok',
    'application' => 'DripStudio',
    'heure'       => now()->toIso8601String(),
]);

Route::get('/categories', [CategorieController::class, 'index']);

Route::get('/meteo', [MeteoController::class, 'index']);

Route::post('/tenues/generer', [TenueController::class, 'generer']);
Route::post('/tenues', [TenueController::class, 'store']);
Route::get('/tenues', [TenueController::class, 'index']);
Route::get('/tenues/{tenue}', [TenueController::class, 'show']);
Route::patch('/tenues/{tenue}/favori', [TenueController::class, 'favori']);
Route::post('/tenues/{tenue}/porter', [TenueController::class, 'porter']);

Route::post('/vetements/analyser', [VetementController::class, 'analyser']);
Route::get('/vetements',  [VetementController::class, 'index']);
Route::post('/vetements', [VetementController::class, 'store']);
Route::get('/vetements/{vetement}', [VetementController::class, 'show']);
Route::patch('/vetements/{vetement}', [VetementController::class, 'update']);
Route::delete('/vetements/{vetement}', [VetementController::class, 'destroy']);

Route::get('/profil', [ProfilController::class, 'show']);
Route::patch('/profil', [ProfilController::class, 'update']);
