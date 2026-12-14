/** Styles du parcours d'ajout, recalcules seulement quand le theme change */

import { useMemo } from "react";

import { creerStylesCapture } from "@/features/ajouter/styles/capture.styles";
import { useTheme } from "@/theme/useTheme";

export function useStylesCapture() {
  const { couleurs, familles } = useTheme();

  return {
    couleurs,
    familles,
    styles: useMemo(
      () => creerStylesCapture(couleurs, familles),
      [couleurs, familles],
    ),
  };
}
