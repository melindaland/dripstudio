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
 * ville_defaut est optionnelle : elle vient de la géolocalisation
 * et non d'une saisie. Côté API, la règle sometimes accepte son absence
 */
export type ProfilModifiable = Pick<
  Profil,
  "pseudo" | "taille_haut" | "taille_bas" | "pointure"
> &
  Partial<Pick<Profil, "ville_defaut">>;