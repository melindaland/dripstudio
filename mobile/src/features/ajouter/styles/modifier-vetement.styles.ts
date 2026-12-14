/** Styles de l'ecran de modification */

import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  zonePhoto: {
    height: 280,
    marginHorizontal: -20,
    marginTop: -4,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: "hidden",
    justifyContent: "center",
  },
  photo: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
  contenuPhoto: { alignItems: "center", justifyContent: "center", gap: 12 },
  entetePhoto: {
    position: "absolute",
    top: 10,
    left: 20,
    right: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  boutonPhoto: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  titrePhoto: { flex: 1, fontSize: 20 },
  legendePhoto: {
    position: "absolute",
    left: 20,
    bottom: 20,
    fontSize: 12,
    textShadowColor: "rgba(0,0,0,0.35)",
    textShadowRadius: 4,
  },
  actionsPhoto: {
    position: "absolute",
    right: 20,
    bottom: 12,
    flexDirection: "row",
    gap: 8,
  },
  optionsMeteo: { gap: 8, marginTop: 16 },
  optionMeteo: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  centre: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
});
