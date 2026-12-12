import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  section: { gap: 12 },
  entete: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  liste: { flexDirection: "row", gap: 12, paddingRight: 20 },
  carte: { width: 140, gap: 6 },
  photoZone: {
    width: 140,
    height: 130,
    borderRadius: 18,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  photo: { width: "100%", height: "100%" },
});
