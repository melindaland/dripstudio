import type { Vetement } from "@/types/dressing";

export type PieceTenue = {
  id: number;
  nom: string;
  photo_url: string | null;
  categorie?: { nom: string; emplacement?: string } | null;
};

export type Tenue = {
  id: number;
  nom: string | null;
  est_favori: boolean;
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
