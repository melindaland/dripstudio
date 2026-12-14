/** Donne la palette et les polices du theme actif */

import { useContext } from "react";
import { useColorScheme } from "react-native";

import { clair, sombre, type Palette } from "./couleurs";
import { ContexteTheme } from "./PreferenceTheme";
import { familles } from "./typographie";

/**
 * Donne a un ecran la palette du moment, claire ou sombre
 */
export function useTheme() {
  const contexte = useContext(ContexteTheme);
  const modeSysteme = useColorScheme();

  const sombreActif = contexte ? contexte.sombreActif : modeSysteme === "dark";

  const couleurs: Palette = sombreActif ? sombre : clair;

  return { couleurs, familles, sombreActif };
}
