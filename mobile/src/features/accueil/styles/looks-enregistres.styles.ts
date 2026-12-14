/** Styles du carrousel des looks enregistres */

import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  section: { gap: 12 },
  entete: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  liste: { flexDirection: "row", gap: 12, paddingRight: 20 },
});
