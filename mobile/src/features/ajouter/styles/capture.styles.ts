/** Styles du parcours d'ajout d'un vetement */

import { StyleSheet } from "react-native";

import type { Palette } from "@/theme/couleurs";

type Familles = {
  titre: string;
  corps: string;
  corpsMoyen: string;
  corpsGras: string;
  corpsTresGras: string;
};

export function creerStylesCapture(couleurs: Palette, familles: Familles) {
  return StyleSheet.create({
    conteneur: { flex: 1, backgroundColor: couleurs.fond },
    defilement: { flex: 1 },
    contenu: { paddingHorizontal: 20, paddingBottom: 20 },

    zonePhoto: {
      height: 300,
      marginHorizontal: -20,
      backgroundColor: couleurs.sauge,
      borderBottomLeftRadius: 24,
      borderBottomRightRadius: 24,
      overflow: "hidden",
    },
    photo: { ...StyleSheet.absoluteFill },
    entetePhoto: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 20,
      paddingTop: 10,
      zIndex: 2,
    },
    boutonRetour: {
      width: 42,
      height: 42,
      borderRadius: 21,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: couleurs.surface,
      borderWidth: 1,
      borderColor: couleurs.bordure,
    },
    titrePhoto: {
      flex: 1,
      color: couleurs.texte,
      fontFamily: familles.titre,
      fontSize: 21,
    },

    ligneDetection: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 14,
    },
    texteDetection: {
      color: couleurs.texteSecondaire,
      fontFamily: familles.corpsMoyen,
      fontSize: 13,
    },
    contenuPhoto: {
      position: "absolute",
      paddingHorizontal: 32,
      top: 100,
      right: 0,
      bottom: 70,
      left: 0,
      alignItems: "center",
      justifyContent: "center",
    },
    instructionPhoto: {
      color: couleurs.texteSecondaire,
      fontFamily: familles.corps,
      fontSize: 13,
      lineHeight: 19,
      textAlign: "center",
    },
    actionsPhoto: {
      position: "absolute",
      right: 20,
      bottom: 16,
      flexDirection: "row",
      gap: 8,
      zIndex: 3,
    },
    actionPhoto: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: couleurs.boutonFond,
    },
    actionGalerie: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: couleurs.surface,
    },
    voile: {
      ...StyleSheet.absoluteFill,
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: "rgba(18,20,16,0.78)",
      zIndex: 1,
    },
    voileTexte: {
      color: couleurs.texte,
      fontFamily: familles.corpsGras,
      fontSize: 15,
    },
    voileDetail: {
      color: couleurs.texteSecondaire,
      fontFamily: familles.corps,
      fontSize: 12,
    },
    bandeauScan: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      backgroundColor: couleurs.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: couleurs.bordure,
      padding: 12,
      marginTop: 12,
    },
    bandeauReussi: {
      backgroundColor: couleurs.sauge,
      borderRadius: 12,
      padding: 12,
      marginTop: 12,
    },
    bandeauPartiel: {
      backgroundColor: couleurs.surface,
      borderRadius: 12,
      padding: 12,
      marginTop: 12,
    },
    bandeauTexte: {
      color: couleurs.texteSecondaire,
      fontFamily: familles.corps,
      fontSize: 13,
    },
    bandeauReussiTexte: {
      color: couleurs.texte,
      fontFamily: familles.corpsGras,
      fontSize: 13,
    },

    label: {
      color: couleurs.texteSecondaire,
      fontFamily: familles.corpsGras,
      fontSize: 13,
      marginTop: 18,
      marginBottom: 8,
    },
    miniLabel: {
      color: couleurs.texteSecondaire,
      fontFamily: familles.corpsMoyen,
      fontSize: 12,
      marginBottom: 6,
    },
    pastilles: { gap: 8, paddingRight: 20 },
    pastille: {
      backgroundColor: couleurs.surface,
      borderWidth: 1,
      borderColor: couleurs.bordure,
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: 999,
    },
    pastilleActive: {
      backgroundColor: couleurs.boutonFond,
      borderColor: couleurs.boutonFond,
    },
    pastilleTexte: {
      color: couleurs.texteSecondaire,
      fontFamily: familles.corpsMoyen,
      fontSize: 13,
    },
    pastilleTexteActive: {
      color: couleurs.boutonTexte,
      fontFamily: familles.corpsGras,
    },
    champ: {
      minHeight: 50,
      backgroundColor: couleurs.surface,
      borderWidth: 1,
      borderColor: couleurs.bordure,
      borderRadius: 14,
      paddingHorizontal: 15,
      paddingVertical: 12,
      fontFamily: familles.corps,
      fontSize: 15,
      color: couleurs.texte,
    },
    couleurs: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    couleurItem: { width: 36, height: 36 },
    couleurRond: {
      width: 36,
      height: 36,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: couleurs.surface,
    },
    couleurRondActif: { borderWidth: 3, borderColor: couleurs.lime },
    ligneTemp: { flexDirection: "row", gap: 12 },
    champTempZone: { flex: 1 },
    pied: {
      paddingHorizontal: 20,
      paddingTop: 10,
      paddingBottom: 8,
      backgroundColor: couleurs.fond,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: couleurs.bordure,
    },
    boutonValider: {
      height: 54,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 999,
      backgroundColor: couleurs.boutonFond,
    },
    boutonValiderDesactive: { backgroundColor: couleurs.surface2 },
    boutonValiderTexte: {
      color: couleurs.boutonTexte,
      fontFamily: familles.corpsTresGras,
      fontSize: 15,
    },
    boutonValiderTexteDesactive: { color: couleurs.texteSecondaire },
    lienZone: { alignItems: "center", paddingTop: 16 },
    lien: {
      color: couleurs.lien,
      fontFamily: familles.corpsMoyen,
      fontSize: 14,
      textDecorationLine: "underline",
    },
    presse: { opacity: 0.72 },
  });
}
