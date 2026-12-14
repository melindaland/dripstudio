/** Types du compte et des identifiants echanges avec l'API */

export type Utilisateur = {
  id: number;
  name: string;
  email: string;
};

/** Ce que renvoient /api/inscription et /api/connexion */
export type Session = {
  jeton: string;
  utilisateur: Utilisateur;
};

export type IdentifiantsConnexion = {
  email: string;
  password: string;
};

export type IdentifiantsInscription = IdentifiantsConnexion & {
  name: string;
  password_confirmation: string;
};
