/** Types de la meteo, de la proposition et du look du jour */

import type { Vetement } from "@/types/dressing";

/**
 * Les pieces d'une proposition sont des vetements du dressing
 */
export type { Vetement };

export type Meteo = {
  temperature: number;
  ressenti: number;
  vent: number;
  pluie_probabilite: number;
  description: string;
  code: number;
  ville: string;
  latitude?: number;
  longitude?: number;
};

export type Proposition = {
  pieces: Vetement[];
  contexte: {
    temperature: number;
    description: string;
  };
};

/** La tenue du jour, gardee sur le telephone jusqu a minuit */
export type LookDuJour = Proposition & {
  enregistre: boolean;
  /** Identifiant de la tenue une fois enregistree */
  tenueId?: number;
  /** Vrai une fois la tenue portee aujourd'hui */
  porte?: boolean;
};
