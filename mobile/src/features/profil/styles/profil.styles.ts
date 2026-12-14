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
    ecran: { flex: 1, backgroundColor: couleurs.fond },
    contenuProfil: { paddingBottom: 30, gap: 20 },
    enteteProfil: {
      backgroundColor: couleurs.encre,
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 20,
      gap: 14,
      borderBottomLeftRadius: 24,
      borderBottomRightRadius: 24,
    },
    ligneEnteteProfil: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    surTitreProfil: {
      color: couleurs.surEncreDoux,
      fontFamily: familles.corpsGras,
      fontSize: 11,
      letterSpacing: 1.2,
    },
    nomProfil: { color: couleurs.surEncre, fontSize: 26, letterSpacing: -0.5 },
    grilleStatistiques: { flexDirection: "row", gap: 8 },
    carteStatistique: {
      flex: 1,
      minHeight: 78,
      padding: 11,
      justifyContent: "center",
      gap: 3,
      borderRadius: 16,
      backgroundColor: couleurs.surfaceSurEncre,
    },
    carteStatistiqueAccent: { backgroundColor: couleurs.lime },
    valeurStatistique: { fontSize: 23, lineHeight: 27 },
    libelleStatistique: {
      color: couleurs.surEncreDoux,
      fontFamily: familles.corps,
      fontSize: 10,
      lineHeight: 13,
    },
    libelleStatistiqueAccent: { color: couleurs.surLimeDoux },
    conseilProfil: {
      backgroundColor: couleurs.surfaceSurEncre,
      borderRadius: 15,
      padding: 12,
    },
    texteConseilProfil: {
      color: couleurs.surEncre,
      fontFamily: familles.corps,
      fontSize: 12,
      lineHeight: 17,
    },
    sectionProfil: { paddingHorizontal: 20, gap: 9 },
    titreSectionProfil: { color: couleurs.texte, fontSize: 19 },
    carteInformations: { borderWidth: 1, borderRadius: 16, overflow: "hidden" },
    ligneInformation: {
      minHeight: 48,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 14,
      gap: 12,
    },
    libelleInformation: { width: 76, fontSize: 13 },
    saisieInformation: {
      flex: 1,
      minHeight: 40,
      paddingVertical: 0,
      textAlign: "right",
      fontSize: 13,
    },
    separateurInformation: { height: StyleSheet.hairlineWidth, marginLeft: 14 },
    valeurVilleZone: { flex: 1, alignItems: "flex-end", gap: 2 },
    valeurVille: { maxWidth: "100%", textAlign: "right", fontSize: 13 },
    sourceVille: { fontSize: 10 },
    grilleMensurations: { flexDirection: "row", gap: 8 },
    champMensuration: { flex: 1, gap: 5 },
    libelleMensuration: { fontSize: 12 },
    selecteurMensuration: {
      height: 44,
      borderWidth: 1,
      borderRadius: 14,
      paddingHorizontal: 9,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 4,
    },
    texteSelecteur: { flex: 1, fontSize: 12 },
    voileSelecteur: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: "rgba(0, 0, 0, 0.42)",
    },
    feuilleSelecteur: {
      maxHeight: "76%",
      borderWidth: 1,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingTop: 18,
      paddingBottom: 28,
    },
    enteteSelecteur: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      paddingBottom: 12,
    },
    titreSelecteur: { fontSize: 19 },
    fermerSelecteur: { fontSize: 14 },
    listeSelecteur: { flexGrow: 0 },
    optionSelecteur: {
      minHeight: 50,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      borderBottomWidth: StyleSheet.hairlineWidth,
    },
    texteOptionSelecteur: { fontSize: 15 },

    // gap espace les deux boutons et la ligne du compte entre eux
    zoneEnregistrement: { paddingHorizontal: 20, paddingTop: 4, gap: 12 },

    boutonPrincipal: {
      minHeight: 48,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 18,
    },

    // Meme forme que le principal, mais en contour : l action est secondaire
    boutonSecondaire: {
      minHeight: 48,
      borderRadius: 24,
      borderWidth: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 18,
    },

    // Rappel discret du compte connecte, entre les deux boutons
    compteConnecte: { fontSize: 12, textAlign: "center" },

    boutonInactif: { opacity: 0.6 },
    texteBouton: { fontSize: 14 },
    etatCentre: {
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
      gap: 12,
    },
    texteErreur: { fontSize: 15 },
  });
}
