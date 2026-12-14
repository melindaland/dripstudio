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
  collage: { height: 300 },
});
