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
      backgroundColor: "#141613",
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 20,
      gap: 14,
      borderBottomLeftRadius: 24,
      borderBottomRightRadius: 24,
    },
    surTitreProfil: {
      color: "#A8AEA0",
      fontFamily: familles.corpsGras,
      fontSize: 11,
      letterSpacing: 1.2,
    },
    nomProfil: { color: "#F2F4EC", fontSize: 26, letterSpacing: -0.5 },
    grilleStatistiques: { flexDirection: "row", gap: 8 },
    carteStatistique: {
      flex: 1,
      minHeight: 78,
      padding: 11,
      justifyContent: "center",
      gap: 3,
      borderRadius: 16,
      backgroundColor: "#2B3029",
    },
    carteStatistiqueAccent: { backgroundColor: couleurs.lime },
    valeurStatistique: { fontSize: 23, lineHeight: 27 },
    libelleStatistique: { color: "#D0D4C9", fontFamily: familles.corps, fontSize: 10, lineHeight: 13 },
    libelleStatistiqueAccent: { color: "#2B3415" },
    conseilProfil: { backgroundColor: "#2B3029", borderRadius: 15, padding: 12 },
    texteConseilProfil: { color: "#F2F4EC", fontFamily: familles.corps, fontSize: 12, lineHeight: 17 },
    sectionProfil: { paddingHorizontal: 20, gap: 9 },
    titreSectionProfil: { color: couleurs.texte, fontSize: 19 },
    carteInformations: { borderWidth: 1, borderRadius: 16, overflow: "hidden" },
    ligneInformation: { minHeight: 40, flexDirection: "row", alignItems: "center", paddingHorizontal: 14, gap: 12 },
    libelleInformation: { width: 76, fontSize: 13 },
    saisieInformation: { flex: 1, minHeight: 40, paddingVertical: 0, textAlign: "right", fontSize: 13 },
    separateurInformation: { height: StyleSheet.hairlineWidth, marginLeft: 14 },
    grilleMensurations: { flexDirection: "row", gap: 8 },
    champMensuration: { flex: 1, gap: 5 },
    libelleMensuration: { fontSize: 12 },
    saisieMensuration: { height: 44, borderWidth: 1, borderRadius: 14, paddingHorizontal: 10, fontSize: 13 },
    zoneEnregistrement: { paddingHorizontal: 20, paddingTop: 1 },
    boutonPrincipal: { minHeight: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", paddingHorizontal: 18 },
    boutonInactif: { opacity: 0.6 },
    texteBouton: { fontSize: 14 },
    etatCentre: { alignItems: "center", justifyContent: "center", padding: 24, gap: 12 },
    texteErreur: { fontSize: 15 },
  });
}
