import { useColorScheme } from "react-native";

import { clair, sombre, type Palette } from "./couleurs";
import { familles } from "./typographie";

/**
 * Donne a un ecran la palette du moment claire iou sombre
 */
export function useTheme() {
  const mode = useColorScheme();
  const sombreActif = mode === "dark";

  const couleurs: Palette = sombreActif ? sombre : clair;

  return { couleurs, familles, sombreActif };
}
