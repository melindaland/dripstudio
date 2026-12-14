<?php

use Illuminate\Support\Facades\Route;

/**
 * DripStudio ne sert aucune page : tout passe par l API
 *
 * La racine renvoie de quoi verifier, depuis un navigateur, que le
 * serveur repond et ou chercher l API
 */
Route::get('/', fn() => [
    'application' => config('app.name'),
    'api'         => url('/api/ping'),
]);
