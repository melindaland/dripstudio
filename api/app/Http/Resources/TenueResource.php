<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Traduit une Tenue en JSON pour l'application mobile
 */
class TenueResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'          => $this->id,
            'nom'         => $this->nom,
            'est_favori'  => $this->est_favori,

            'enregistree_le' => $this->created_at?->toDateString(),

            // Present seulement si le controleur a compte les ports
            'nb_ports' => $this->whenCounted('ports'),

            // Contexte météo au moment de la génération
            'contexte' => [
                'temperature' => $this->temperature_generation,
                'description' => $this->description_meteo,
            ],

            // Déjà triées par ordre d'empilement grâce à la relation
            'pieces' => VetementResource::collection($this->whenLoaded('vetements')),
        ];
    }
}
