/** Styles de la fiche d'une tenue */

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
  // Sans marge laterale : le cadre de la tenue part bord a bord, comme
  // sur l ecran de generation
  contenu: { paddingBottom: 28, gap: 16 },
  // Tout ce qui suit le cadre reprend la marge de 20
  corps: { paddingHorizontal: 20, gap: 18 },
  // Meme cadre que l ecran de generation : arrondi en bas seulement
  apercu: {
    minHeight: 420,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    padding: 20,
    gap: 16,
  },
  pastilles: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  collage: { height: 340 },
});
