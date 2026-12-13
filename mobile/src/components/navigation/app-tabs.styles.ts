import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  barre: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 8,
  },
  cellule: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    minHeight: 48,
  },
  presse: {
    opacity: 0.6,
  },
  libelle: {
    fontSize: 11,
    letterSpacing: -0.1,
  },
  bulle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
});
