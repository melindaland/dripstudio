import { StyleSheet } from "react-native";

import type { Palette } from "@/theme/couleurs";

type Familles = {
  titre: string;
  corps: string;
  corpsGras: string;
};

export function creerStylesErreurs(couleurs: Palette, familles: Familles) {
  return StyleSheet.create({
    ecran: { flex: 1, backgroundColor: couleurs.fond },
    contenu: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 28,
      paddingVertical: 36,
      gap: 14,
    },
    iconeFond: {
      width: 76,
      height: 76,
      borderRadius: 38,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 4,
    },
    titre: {
      color: couleurs.texte,
      fontFamily: familles.titre,
      fontSize: 23,
      textAlign: "center",
    },
    description: {
      color: couleurs.texteSecondaire,
      fontFamily: familles.corps,
      fontSize: 15,
      lineHeight: 22,
      textAlign: "center",
    },
    boutonPrincipal: {
      minHeight: 48,
      minWidth: 210,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 22,
      marginTop: 6,
    },
    texteBoutonPrincipal: {
      fontFamily: familles.corpsGras,
      fontSize: 14,
    },
    boutonSecondaire: {
      minHeight: 42,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 16,
    },
    texteBoutonSecondaire: {
      color: couleurs.lien,
      fontFamily: familles.corpsGras,
      fontSize: 14,
    },
    compacte: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 10,
      borderWidth: 1,
      borderRadius: 16,
      padding: 12,
    },
    contenuCompacte: { flex: 1, gap: 4 },
    titreCompacte: {
      color: couleurs.texte,
      fontFamily: familles.corpsGras,
      fontSize: 13,
    },
    texteCompacte: {
      color: couleurs.texteSecondaire,
      fontFamily: familles.corps,
      fontSize: 12,
      lineHeight: 17,
    },
    boutonReessayerCompact: {
      alignSelf: "flex-start",
      paddingTop: 5,
      paddingRight: 10,
      paddingBottom: 2,
    },
    texteReessayerCompact: {
      color: couleurs.lien,
      fontFamily: familles.corpsGras,
      fontSize: 12,
    },
  });
}
