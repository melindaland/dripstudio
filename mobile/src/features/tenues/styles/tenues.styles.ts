/** Styles de la grille des tenues */

import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  ecran: { flex: 1 },
  centre: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  contenu: { padding: 20, paddingBottom: 28, gap: 14 },
  entete: { gap: 6, marginBottom: 12 },
  filtres: { flexDirection: "row", gap: 8, marginTop: 12 },
  filtre: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  ligne: { gap: 12, marginBottom: 14 },
  vide: {
    alignItems: "center",
    paddingHorizontal: 22,
    paddingTop: 70,
    gap: 12,
  },
  bouton: {
    minHeight: 46,
    borderRadius: 23,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});
