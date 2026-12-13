import { StyleSheet } from "react-native";

import type { Palette } from "@/theme/couleurs";

type Familles = {
  titre: string;
  corps: string;
  corpsMoyen: string;
  corpsGras: string;
};

export function creerStylesProfil(couleurs: Palette, familles: Familles) {
  return StyleSheet.create({
    ecran: {
      flex: 1,
      backgroundColor: couleurs.fond,
    },
    contenu: {
      padding: 20,
      gap: 18,
      paddingBottom: 40,
    },
    titre: {
      color: couleurs.texte,
      fontFamily: familles.titre,
      fontSize: 28,
    },
    sousTitre: {
      color: couleurs.texteSecondaire,
      fontFamily: familles.corps,
      fontSize: 13,
      marginTop: -10,
    },
    champ: {
      gap: 6,
    },
    libelle: {
      color: couleurs.texteSecondaire,
      fontFamily: familles.corpsMoyen,
      fontSize: 13,
    },
    saisie: {
      backgroundColor: couleurs.surface,
      borderColor: couleurs.bordure,
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      color: couleurs.texte,
      fontFamily: familles.corps,
      fontSize: 15,
    },
    bouton: {
      backgroundColor: couleurs.boutonFond,
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: "center",
      marginTop: 6,
    },
    boutonInactif: {
      opacity: 0.4,
    },
    boutonTexte: {
      color: couleurs.boutonTexte,
      fontFamily: familles.corpsGras,
      fontSize: 15,
    },
    centre: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },
  });
}
