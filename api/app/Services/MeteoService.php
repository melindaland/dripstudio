<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Récupère la météo du jour auprès d'Open-Meteo
 *
 * Open-Meteo est gratuit, sans clé API et sans inscription
 */
class MeteoService
{
    /**
     * Météo actuelle à un point donné
     *
     * Renvoie null si le service est injoignable
     */
    public function pour(float $latitude, float $longitude): ?array
    {

        $lat = round($latitude, 2);
        $lon = round($longitude, 2);

        return Cache::remember(
            "meteo:{$lat}:{$lon}",
            config('services.meteo.cache'),
            fn() => $this->interroger($lat, $lon),
        );
    }

    private function interroger(float $latitude, float $longitude): ?array
    {
        try {
            $reponse = Http::timeout(8)->get(config('services.meteo.url'), [
                'latitude'  => $latitude,
                'longitude' => $longitude,

                // vent, plui, neige etc
                'current'   => 'temperature_2m,apparent_temperature,weather_code,precipitation,wind_speed_10m',

                // température min/max et proba de pluie dans la journée
                'daily'     => 'temperature_2m_max,temperature_2m_min,precipitation_probability_max',

                'timezone'  => 'auto',
                'forecast_days' => 1,
            ]);

            if ($reponse->failed()) {
                Log::warning('Meteo : reponse en echec', ['statut' => $reponse->status()]);
                return null;
            }

            $code = (int) $reponse->json('current.weather_code');

            return [
                'temperature'     => round((float) $reponse->json('current.temperature_2m'), 1),
                'ressenti'        => round((float) $reponse->json('current.apparent_temperature'), 1),
                'temperature_min' => round((float) $reponse->json('daily.temperature_2m_min.0'), 1),
                'temperature_max' => round((float) $reponse->json('daily.temperature_2m_max.0'), 1),

                // Arrondi à l'entier
                'vent'            => (int) round((float) $reponse->json('current.wind_speed_10m')),

                // Peut être absent selon la zone, d'où le repli à 0
                'pluie_probabilite' => (int) ($reponse->json('daily.precipitation_probability_max.0') ?? 0),

                'code'            => $code,
                'description'     => $this->decrire($code),
                'pluie'           => $this->estPluvieux($code, (float) $reponse->json('current.precipitation')),
                'neige'           => $this->estNeigeux($code),
                'releve_a'        => now()->toIso8601String(),
            ];
        } catch (\Throwable $e) {
            Log::warning('Meteo : service injoignable', ['message' => $e->getMessage()]);
            return null;
        }
    }

    /**
     * Traduit le code météo international en phrase française
     */
    private function decrire(int $code): string
    {
        return match (true) {
            $code === 0            => 'Ciel dégagé',
            $code === 1            => 'Plutôt dégagé',
            $code === 2            => 'Partiellement nuageux',
            $code === 3            => 'Couvert',
            in_array($code, [45, 48])     => 'Brouillard',
            in_array($code, [51, 53, 55]) => 'Bruine',
            in_array($code, [56, 57])     => 'Bruine verglaçante',
            $code === 61           => 'Pluie faible',
            $code === 63           => 'Pluie modérée',
            $code === 65           => 'Pluie forte',
            in_array($code, [66, 67])     => 'Pluie verglaçante',
            $code === 71           => 'Neige faible',
            $code === 73           => 'Neige modérée',
            $code === 75           => 'Neige forte',
            $code === 77           => 'Grains de neige',
            in_array($code, [80, 81, 82]) => 'Averses',
            in_array($code, [85, 86])     => 'Averses de neige',
            $code === 95           => 'Orage',
            in_array($code, [96, 99])     => 'Orage avec grêle',
            default                => 'Conditions inconnues',
        };
    }

    /**
     * Vrai s'il faut une pièce imperméable
     */
    private function estPluvieux(int $code, float $precipitation): bool
    {
        $codesPluie = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99];

        return in_array($code, $codesPluie, true) || $precipitation > 0.2;
    }

    private function estNeigeux(int $code): bool
    {
        return in_array($code, [71, 73, 75, 77, 85, 86], true);
    }
}
