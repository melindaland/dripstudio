/**
 * Profil renvoyé par GET /api/profil
 */
export type Profil = {
  pseudo: string | null;
  taille_haut: string | null;
  taille_bas: string | null;
  pointure: number | null;
  ville_defaut: string | null;
  latitude: string | number | null;
  longitude: string | number | null;
};

/**
 * Les seuls champs que l'écran Profil peut modifier
 */
export type ProfilModifiable = Pick<
  Profil,
  "pseudo" | "taille_haut" | "taille_bas" | "pointure" | "ville_defaut"
>;
