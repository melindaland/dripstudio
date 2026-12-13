import { StyleSheet } from "react-native";

import type { Palette } from "@/theme/couleurs";

type Familles = { titre: string };

export function creerStylesProfil(couleurs: Palette, familles: Familles) {
  return StyleSheet.create({
    ecran: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: couleurs.fond,
    },
    titre: {
      color: couleurs.texte,
      fontFamily: familles.titre,
      fontSize: 28,
    },
  });
}
