/** Types de la tenue, de ses pieces et d'une proposition */

import type { Vetement } from "@/types/dressing";

export type PieceTenue = {
  id: number;
  nom: string;
  photo_url: string | null;
  categorie?: { nom: string; emplacement?: string } | null;
  usage?: Vetement["usage"];
};

export type Tenue = {
  id: number;
  nom: string | null;
  est_favori: boolean;
  enregistree_le?: string | null;
  /** Absent quand l'API n'a pas compte les ports */
  nb_ports?: number;
  contexte: {
    temperature: number | null;
    description: string | null;
  };
  pieces: PieceTenue[];
};

export type PropositionTenue = {
  pieces: Vetement[];
  contexte: {
    temperature: number;
    description: string | null;
  };
  avertissement?: string | null;
};
