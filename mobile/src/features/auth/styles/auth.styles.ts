/** Styles des ecrans de connexion et d'inscription */

import { StyleSheet } from "react-native";

import type { Palette } from "@/theme/couleurs";

type Familles = {
  titre: string;
  corps: string;
  corpsMoyen: string;
  corpsGras: string;
};

export function creerStylesAuth(couleurs: Palette, familles: Familles) {
  return StyleSheet.create({
    ecran: {
      flex: 1,
      backgroundColor: couleurs.fond,
    },
    contenu: {
      flexGrow: 1,
      justifyContent: "center",
      padding: 24,
      gap: 16,
    },
    titre: {
      color: couleurs.texte,
      fontFamily: familles.titre,
      fontSize: 28,
    },
    accroche: {
      color: couleurs.texteSecondaire,
      fontFamily: familles.corps,
      fontSize: 14,
      marginTop: -10,
      marginBottom: 6,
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
    erreur: {
      backgroundColor: couleurs.surface2,
      borderColor: couleurs.bordure,
      borderWidth: 1,
      borderRadius: 12,
      padding: 12,
    },
    erreurTexte: {
      color: couleurs.texte,
      fontFamily: familles.corps,
      fontSize: 13,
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
    lien: {
      color: couleurs.lien,
      fontFamily: familles.corpsMoyen,
      fontSize: 14,
      textAlign: "center",
      marginTop: 10,
    },
  });
}
