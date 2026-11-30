import axios from 'axios';

/**
 * Client HTTP unique pour l'application : tous les appels à l'api passent ici.
 */

const baseURL = process.env.EXPO_PUBLIC_API_URL ?? 'http://127.0.0.1:8000/api';

export const api = axios.create({
  baseURL,

  timeout: 10000,

  headers: {
    // laravel : répond en JSON par défaut
    Accept: 'application/json',
  },
});

/**
 * Gestion des erreurs de l'API
 */
api.interceptors.response.use(
  (reponse) => reponse,
  (erreur) => {
    if (erreur.response) {
      // Le serveur a répondu, mais avec une erreur (422, 500…)
      console.log(
        `[API] ${erreur.response.status} sur ${erreur.config?.url}`,
        erreur.response.data,
      );
    } else {
      // aucune réponse : serveur éteint, mauvaise adresse, réseau coupé
      console.log(`[API] Serveur injoignable sur ${baseURL}`, erreur.message);
    }
    return Promise.reject(erreur);
  },
);