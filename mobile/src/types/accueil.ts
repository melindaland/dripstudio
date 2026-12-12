export type Profil = {
  pseudo: string | null;
  ville_defaut: string | null;
  latitude: string | number | null;
  longitude: string | number | null;
};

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
