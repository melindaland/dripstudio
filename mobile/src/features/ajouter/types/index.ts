/** Types de la categorie et de l'analyse renvoyee par le scan */

export type Categorie = {
  id: number;
  nom: string;
  emplacement: string;
  temperatures_defaut: { min: number; max: number };
};

/**
 * Résultat du détourage, renvoyé avec l'analyse
 * jeton sert à réclamer le PNG au moment de l'enregistrement
 */
export type Detourage = {
  reussi: boolean;
  url: string | null;
  jeton: string | null;
};

/** Ce que renvoie POST /api/vetements/analyser */
export type Analyse = {
  couleur_hex: string | null;
  categorie_id: number | null;
  categorie: string | null;
  motif: string | null;
  nom_suggere: string | null;
  source: "ia" | "couleur";
  detourage: Detourage;
};
