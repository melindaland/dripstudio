/** Types du vetement et des filtres du dressing */

export type Filtre =
  | "tous"
  | "haut"
  | "bas"
  | "pieds"
  | "exterieur"
  | "accessoire"
  | "oubliees";

export type Vetement = {
  id: number;
  nom: string;
  couleur_hex: string | null;
  motif: string | null;
  photo_url: string | null;
  temperatures: { min: number; max: number };
  impermeable: boolean;
  coupe_vent: boolean;
  categorie: {
    id: number;
    nom: string;
    emplacement: string;
  } | null;
  usage: {
    nb_ports: number;
    derniere_fois_porte: string | null;
    jamais_porte: boolean;
  };
};
