/** Client HTTP unique : jeton, session expiree et messages d'erreur */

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
 */
export function jetonActuel(): string | null {
  return jetonCourant;
}

/**
 * Action a lancer quand l'API refuse le jeton
 * Ce fichier ne peut pas importer AuthProvider, qui l'importe deja :
 * AuthProvider vient donc s'inscrire ici au demarrage
 */
let surSessionExpiree: (() => void) | null = null;

export function quandSessionExpire(action: (() => void) | null): void {
  surSessionExpiree = action;
}

export const api = create({
  baseURL,

  timeout: 10000,

  headers: {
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
 * Session expiree et journalisation des erreurs
 */
api.interceptors.response.use(
  (reponse) => reponse,
  (erreur) => {
    const jetonEnvoye = Boolean(erreur.config?.headers?.Authorization);

    if (erreur.response?.status === 401 && jetonEnvoye) {
      surSessionExpiree?.();
    }

    // Rien dans la console de l'application publiee
    if (__DEV__) {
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
    }

    return Promise.reject(erreur);
  },
);

/**
 * Message d'erreur lisible a partir d'une erreur axios
 *
 * Laravel renvoie "errors" champ par champ sur une validation refusee (422)
 * et "message" sur les autres echecs. Sans reponse du tout, il reste le
 * texte de secours
 */
export function messageErreur(
  erreur: unknown,
  secours = "Réessayez dans un instant.",
): string {
  const reponse = erreur as {
    response?: {
      status?: number;
      data?: {
        message?: string;
        errors?: Record<string, string[]>;
      };
    };
  };

  // 429 vient de la limitation de debit : le message du serveur
  // n explique pas a l utilisatrice combien de temps patienter
  if (reponse.response?.status === 429) {
    return "Trop de tentatives. Patientez une minute avant de réessayer.";
  }

  const erreurs = reponse.response?.data?.errors;

  if (erreurs) {
    return Object.values(erreurs).flat().join("\n");
  }

  return reponse.response?.data?.message ?? secours;
}
