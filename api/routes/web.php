<?php

/** Seule route hors API : la racine, qui dit ou trouver l API */

use Illuminate\Support\Facades\Route;

Route::get('/', fn() => [
    'application' => config('app.name'),
    'api'         => url('/api/ping'),
]);
