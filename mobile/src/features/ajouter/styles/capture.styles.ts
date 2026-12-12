import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  conteneur: { flex: 1, backgroundColor: "#EAF0CE" },

  // paddingBottom généreux, la barre d'onglets recouvre le bas de l'écran
  contenu: { paddingHorizontal: 20, paddingBottom: 140 },

  titre: { fontSize: 26, fontWeight: "700", color: "#3F334D", paddingTop: 12 },
  sousTitre: { fontSize: 14, color: "#7D8491", marginTop: 4, marginBottom: 16 },

  zonePhoto: {
    height: 260,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  photo: { width: "100%", height: "100%" },
  placeholder: { color: "#C0C5C1", fontSize: 15 },

  // Recouvre toute la zone photo pendant l'analyse
  voile: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(63,51,77,0.75)",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  voileTexte: { color: "#FFFFFF", fontSize: 15, fontWeight: "600" },
  voileDetail: { color: "#C0C5C1", fontSize: 12 },

  // Bandeau sous la photo, reste visible quand on fait défiler
  bandeauScan: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  bandeauReussi: {
    backgroundColor: "#D9E7B8",
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  bandeauPartiel: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  bandeauTexte: { fontSize: 13, color: "#574B60" },
  bandeauReussiTexte: { fontSize: 13, color: "#3F334D", fontWeight: "600" },

  // Conseils de prise de vue, affichés seulement avant la photo
  conseils: {
    backgroundColor: "rgba(255,255,255,0.6)",
    borderRadius: 12,
    padding: 14,
    marginTop: 14,
    gap: 6,
  },
  conseilsTitre: {
    fontSize: 13,
    fontWeight: "700",
    color: "#3F334D",
    marginBottom: 2,
  },
  conseilLigne: { flexDirection: "row", gap: 8, alignItems: "flex-start" },
  conseilPuce: { color: "#7D8491", fontSize: 13, lineHeight: 18 },
  conseilTexte: { flex: 1, fontSize: 13, color: "#574B60", lineHeight: 18 },

  boutonsPhoto: { gap: 8, marginTop: 12 },
  boutonPrincipal: {
    backgroundColor: "#3F334D",
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
  },
  boutonPrincipalTexte: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
  boutonSecondaire: {
    borderWidth: 1.5,
    borderColor: "#574B60",
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
  },
  boutonSecondaireTexte: { color: "#574B60", fontSize: 15, fontWeight: "600" },

  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#3F334D",
    marginTop: 24,
    marginBottom: 8,
  },
  miniLabel: { fontSize: 12, color: "#7D8491", marginBottom: 4 },

  // Pastilles, utilisées pour les catégories et pour les motifs
  pastilles: { gap: 8, paddingRight: 20 },
  pastillesEnGrille: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pastille: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  pastilleActive: { backgroundColor: "#3F334D" },
  pastilleTexte: { color: "#574B60", fontSize: 14, fontWeight: "500" },
  pastilleTexteActive: { color: "#FFFFFF" },

  champ: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: "#3F334D",
  },

  // Couleurs : une pastille et son nom dessous
  couleurs: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  couleurItem: { width: 62, alignItems: "center", gap: 4 },
  couleurRond: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "#C0C5C1",
  },
  couleurRondActif: { borderWidth: 3, borderColor: "#3F334D" },
  couleurNom: { fontSize: 10.5, color: "#7D8491", textAlign: "center" },
  couleurNomActif: { color: "#3F334D", fontWeight: "700" },

  ligneTemp: { flexDirection: "row", gap: 12 },
  champTempZone: { flex: 1 },

  boutonValider: {
    backgroundColor: "#574B60",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 28,
  },
  boutonDesactive: { backgroundColor: "#C0C5C1" },

  lienZone: { alignItems: "center", paddingTop: 16 },
  lien: { color: "#7D8491", fontSize: 14, textDecorationLine: "underline" },
});
