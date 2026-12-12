import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  barre: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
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
  },
  bulle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
});
