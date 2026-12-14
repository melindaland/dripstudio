/** Styles de la grille du dressing */

import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  ecran: { flex: 1 },
  centre: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  contenu: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 120,
    gap: 14,
  },
  entete: { gap: 16, marginBottom: 18 },
  titreLigne: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titre: { fontSize: 28, letterSpacing: -0.5 },
  sousTitre: { fontSize: 13, marginTop: 4 },
  recherche: {
    height: 46,
    borderWidth: 1,
    borderRadius: 23,
    paddingHorizontal: 16,
    fontSize: 14,
  },
  // Deborde jusqu aux bords de l ecran, la marge passe a l interieur
  defilementFiltres: { marginHorizontal: -20 },
  filtres: { flexDirection: "row", gap: 8, paddingHorizontal: 20 },
  filtre: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  pointFiltre: { width: 7, height: 7, borderRadius: 4 },
  ligneGrille: { gap: 12, marginBottom: 16 },
  carte: { flex: 1, gap: 6 },
  zonePhoto: {
    aspectRatio: 0.78,
    borderRadius: 18,
    overflow: "hidden",
    justifyContent: "flex-end",
    padding: 10,
  },
  photo: { ...StyleSheet.absoluteFill }, 
  badgeSurPhoto: { position: "absolute", top: 10, left: 10, zIndex: 2 },
  legendePhoto: { fontSize: 12 },
  nomVetement: { fontSize: 14, letterSpacing: -0.1 },
  categorieVetement: { fontSize: 12 },
  vide: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 64,
    gap: 12,
  },
  titreVide: { fontSize: 20, textAlign: "center" },
  texteVide: { fontSize: 14, textAlign: "center", lineHeight: 21 },
  boutonPrincipal: {
    minHeight: 46,
    borderRadius: 23,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
});
