<?php

/** Services externes : Gemini pour le scan, rembg pour le detourage */

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'gemini' => [
        'key' => env('GEMINI_API_KEY'),

        // Liste de modèles essayés dans l'ordre, le premier qui répond gagne, évite de devoir intervenir quand Google en retire ou en renomme un
        'models' => array_values(array_filter(array_map(
            'trim',
            explode(',', (string) env('GEMINI_MODELS', 'gemini-3.5-flash-lite')),
        ))),

        'url' => 'https://generativelanguage.googleapis.com/v1beta/models',
    ],

    'meteo' => [
        // Open-Meteo
        'url' => 'https://api.open-meteo.com/v1/forecast',

        // Duree de mise en cache d un releve, en secondes
        'cache' => 1800,
    ],

    'detourage' => [
        'url'   => env('REMBG_URL', 'http://127.0.0.1:7001/api/remove'),
        'model' => env('REMBG_MODEL', 'u2net'),
        // image trop grande, le service plante, donc on la redimensionne
        'largeur_max' => 1024,
        // Le service tourne en local, 20 secondes couvrent largement
        'timeout' => 20,
    ],
];
