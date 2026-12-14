<?php

/** Position de l utilisatrice puis releve meteo, partages par deux controleurs */

namespace App\Http\Controllers\Concerns;

use App\Models\Profil;
use App\Services\MeteoService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

trait ResoutLaMeteo
{
    /**
     * Renvoie le releve meteo, ou la reponse d erreur a retourner telle quelle
     *
     * Deux routes ont besoin de la meteo : l ecran d accueil et la
     * generation d une tenue. Les deux doivent retrouver la position de
     * la meme facon, et echouer de la meme facon, sinon l application
     * recoit deux messages differents pour un meme probleme
     *
     * L appelante teste le type du retour :
     *   if ($releve instanceof JsonResponse) { return $releve; }
     *
     * @param array<string, mixed> $donnees Les champs latitude et longitude deja valides
     * @return array<string, mixed>|JsonResponse
     */
    private function releveMeteo(
        array $donnees,
        MeteoService $meteo,
        bool $memoriserLaPosition = false,
    ): array|JsonResponse {
        // firstOrCreate : une nouvelle utilisatrice n a pas encore de profil
        $profil = Profil::firstOrCreate(['user_id' => Auth::id()]);

        $latitude  = $donnees['latitude']  ?? $profil->latitude;
        $longitude = $donnees['longitude'] ?? $profil->longitude;

        if ($latitude === null || $longitude === null) {
            return response()->json(['message' => 'Aucune position disponible'], 422);
        }

        // On memorise la position pour les fois ou le GPS sera muet
        if ($memoriserLaPosition && isset($donnees['latitude'], $donnees['longitude'])) {
            $profil->update([
                'latitude'  => $donnees['latitude'],
                'longitude' => $donnees['longitude'],
            ]);
        }

        $releve = $meteo->pour((float) $latitude, (float) $longitude);

        if ($releve === null) {
            return response()->json(['message' => 'Service météo indisponible'], 503);
        }

        return $releve;
    }
}
