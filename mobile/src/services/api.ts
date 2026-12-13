import { create } from "axios";

/**
 * Client HTTP unique de l'application : tous les appels à l'API passent ici
 */

const baseURL = process.env.EXPO_PUBLIC_API_URL;

/**
 * Vérfiication de la présence de l'URL de l'API 
 */
if (!baseURL) {
  throw new Error(
    "EXPO_PUBLIC_API_URL est absente. Créez mobile/.env avec l'adresse de l'API, puis relancez avec npx expo start --clear",
  );
}

export const api = create({
  baseURL,

  timeout: 10000,

  headers: {
    // Laravel répond en JSON quand on le lui demande
    Accept: "application/json",
  },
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
      // Aucune réponse : serveur éteint, mauvaise adresse, réseau coupé
      console.log(`[API] Serveur injoignable sur ${baseURL}`, erreur.message);
    }
    return Promise.reject(erreur);
  },
);
