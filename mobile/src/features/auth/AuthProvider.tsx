import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  connecter as connecterApi,
  deconnecter as deconnecterApi,
  inscrire as inscrireApi,
  recupererUtilisateur,
} from "./services/authApi";
import { effacerJeton, ecrireJeton, lireJeton } from "./stockage";
import type {
  IdentifiantsConnexion,
  IdentifiantsInscription,
  Utilisateur,
} from "./types";
import { definirJeton } from "@/services/api";

type Contexte = {
  utilisateur: Utilisateur | null;
  /** Vrai tant qu'on n'a pas fini de relire le jeton */
  verificationEnCours: boolean;
  connecter: (identifiants: IdentifiantsConnexion) => Promise<void>;
  inscrire: (identifiants: IdentifiantsInscription) => Promise<void>;
  deconnecter: () => Promise<void>;
};

const AuthContext = createContext<Contexte | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [utilisateur, setUtilisateur] = useState<Utilisateur | null>(null);
  const [verificationEnCours, setVerificationEnCours] = useState(true);

  /**
   * Au démarrage, on relit le jeton et on vérifie qu'il vaut encore
   */
  useEffect(() => {
    (async () => {
      const jeton = await lireJeton();

      if (jeton === null) {
        setVerificationEnCours(false);
        return;
      }

      definirJeton(jeton);

      try {
        setUtilisateur(await recupererUtilisateur());
      } catch {
        definirJeton(null);
        await effacerJeton();
      } finally {
        setVerificationEnCours(false);
      }
    })();
  }, []);

  async function ouvrirSession(jeton: string, nouvel: Utilisateur) {
    definirJeton(jeton);
    await ecrireJeton(jeton);
    setUtilisateur(nouvel);
  }

  return (
    <AuthContext.Provider
      value={{
        utilisateur,
        verificationEnCours,

        connecter: async (identifiants) => {
          const session = await connecterApi(identifiants);
          await ouvrirSession(session.jeton, session.utilisateur);
        },

        inscrire: async (identifiants) => {
          const session = await inscrireApi(identifiants);
          await ouvrirSession(session.jeton, session.utilisateur);
        },

        /**
         * On efface le jeton local même si l'API ne répond pas
         */
        deconnecter: async () => {
          try {
            await deconnecterApi();
          } catch {
            // L'important est de ne plus l'avoir sur l'appareil
          }
          definirJeton(null);
          await effacerJeton();
          setUtilisateur(null);
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): Contexte {
  const contexte = useContext(AuthContext);

  if (contexte === null) {
    throw new Error("useAuth doit être utilisé dans un AuthProvider");
  }

  return contexte;
}
