import { create } from "axios";

/**
 * Client HTTP unique de l'application : tous les appels à l'API passent ici
 */

const baseURL = process.env.EXPO_PUBLIC_API_URL;

/**
 * Échec immédiat plutôt que repli silencieux
 */
if (!baseURL) {
  throw new Error(
    "EXPO_PUBLIC_API_URL est absente. Créez mobile/.env avec l'adresse de l'API, puis relancez avec npx expo start --clear",
  );
}

/**
 * Le jeton de session, a ajouter a chaque requete
 */
let jetonCourant: string | null = null;

export function definirJeton(jeton: string | null): void {
  jetonCourant = jeton;
}

/**
 * Lecture du jeton pour les requetes qui ne passent pas par axios
 *
 * Un composant Image telecharge son URL lui meme, sans intercepteur :
 * il doit donc pouvoir joindre le jeton par ses propres moyens
 */
export function jetonActuel(): string | null {
  return jetonCourant;
}

export const api = create({
  baseURL,

  timeout: 10000,

  headers: {
    // Laravel répond en JSON quand on le lui demande explicitement
    Accept: "application/json",
  },
});

/**
 * Ajoute le jeton à chaque requête
 */
api.interceptors.request.use((config) => {
  if (jetonCourant) {
    config.headers.Authorization = `Bearer ${jetonCourant}`;
  }
  return config;
});

/**
 * Journalisation des erreurs de l'API
 */
api.interceptors.response.use(
  (reponse) => reponse,
  (erreur) => {
    if (erreur.response) {
      // Le serveur a répondu, mais avec une erreur (422, 500...)
      console.log(
        `[API] ${erreur.response.status} sur ${erreur.config?.url}`,
        erreur.response.data,
      );
    } else {
      // Aucune réponse du au serveur éteint, mauvaise adresse, réseau coupé
      console.log(`[API] Serveur injoignable sur ${baseURL}`, erreur.message);
    }
    return Promise.reject(erreur);
  },
);
