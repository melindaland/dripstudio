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

export type Vetement = {
  id: number;
  nom: string;
  photo_url: string | null;
  usage: {
    nb_ports: number;
    derniere_fois_porte: string | null;
    jamais_porte: boolean;
  };
  categorie: {
    nom: string;
    emplacement: string;
  } | null;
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
