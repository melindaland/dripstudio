import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  ecran: { flex: 1 },
  centre: { flex: 1, alignItems: "center", justifyContent: "center" },
  entete: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    gap: 12,
  },
  titre: { flex: 1, textAlign: "center", fontSize: 20 },
  contenu: { padding: 20, paddingBottom: 28, gap: 18 },
  apercu: { minHeight: 400, borderRadius: 24, padding: 16, gap: 12 },
  pastilles: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  pastille: {
    overflow: "hidden",
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
    fontSize: 12,
  },
  piece: {
    minHeight: 90,
    borderRadius: 16,
    padding: 12,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  photo: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
  nomPiece: { fontSize: 15 },
  bouton: {
    minHeight: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
});
