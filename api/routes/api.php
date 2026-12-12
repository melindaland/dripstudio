<?php

use App\Http\Controllers\Api\CategorieController;
use App\Http\Controllers\Api\VetementController;
use Illuminate\Support\Facades\Route;

/**
 * Routes de l'API DripStudio
 */

/**
 * Route de diagnostic, pour vérifier depuis le téléphone qu'il joint bien l'ordinateur sur le réseau Wi-Fi.
 */
Route::get('/ping', fn() => [
    'statut'      => 'ok',
    'application' => 'DripStudio',
    'heure'       => now()->toIso8601String(),
]);

Route::get('/categories', [CategorieController::class, 'index']);

Route::post('/vetements/analyser', [VetementController::class, 'analyser']);
Route::get('/vetements',  [VetementController::class, 'index']);
Route::post('/vetements', [VetementController::class, 'store']);
