/** Memorise le theme choisi et le partage a l'application */

import * as SecureStore from "expo-secure-store";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useColorScheme } from "react-native";

/**
 * Les trois valeurs que peut prendre la preference d'apparence
 */
export type ModeTheme = "systeme" | "clair" | "sombre";

const CLE = "dripstudio.theme";

const MODES_VALIDES: ModeTheme[] = ["systeme", "clair", "sombre"];

type ValeurContexte = {
  mode: ModeTheme;
  definirMode: (mode: ModeTheme) => void;
  sombreActif: boolean;
};

/**
 * Exporte pour que useTheme puisse lire le contexte sans le rendre obligatoire
 */
export const ContexteTheme = createContext<ValeurContexte | null>(null);

export function PreferenceThemeProvider({ children }: { children: ReactNode }) {
  const modeSysteme = useColorScheme();
  const [mode, setMode] = useState<ModeTheme>("systeme");

  useEffect(() => {
    let vivant = true;

    SecureStore.getItemAsync(CLE)
      .then((valeur) => {
        if (!vivant) return;

        if (valeur && MODES_VALIDES.includes(valeur as ModeTheme)) {
          setMode(valeur as ModeTheme);
        }
      })
      .catch(() => {
        // Sans preference lisible on reste sur systeme
      });

    return () => {
      vivant = false;
    };
  }, []);

  /**
   * L'ecriture ne bloque pas l'affichage, la bascule doit etre instantanee
   */
  const definirMode = useCallback((nouveau: ModeTheme) => {
    setMode(nouveau);

    SecureStore.setItemAsync(CLE, nouveau).catch(() => {
      // Une preference non rangee se perdra au prochain lancement, sans plus
    });
  }, []);

  const sombreActif =
    mode === "systeme" ? modeSysteme === "dark" : mode === "sombre";

  const valeur = useMemo(
    () => ({ mode, definirMode, sombreActif }),
    [mode, definirMode, sombreActif],
  );

  return (
    <ContexteTheme.Provider value={valeur}>{children}</ContexteTheme.Provider>
  );
}

/**
 * Pour les ecrans qui changent la preference, pas seulement qui la lisent
 */
export function usePreferenceTheme() {
  const contexte = useContext(ContexteTheme);

  if (!contexte) {
    throw new Error(
      "usePreferenceTheme doit etre appele sous PreferenceThemeProvider",
    );
  }

  return contexte;
}
