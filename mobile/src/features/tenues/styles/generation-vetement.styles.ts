/** Styles de l'ecran de generation */

import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  ecran: { flex: 1 },
  entete: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    gap: 12,
  },
  boutonRetour: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  titre: { flex: 1, textAlign: "center", fontSize: 20 },
  espaceEntete: { width: 40 },
  contenu: { paddingBottom: 28, gap: 16 },
  zoneLook: {
    minHeight: 420,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    padding: 20,
    gap: 16,
  },
  pastilles: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pastille: {
    overflow: "hidden",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    fontSize: 12,
  },
  collage: { height: 340 },
  avertissement: { marginHorizontal: 20, borderRadius: 16, padding: 14, lineHeight: 19, fontSize: 13 },
  actions: { paddingHorizontal: 20, gap: 10 },
  bouton: {
    minHeight: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  boutonSecondaire: { borderWidth: 1 },
  texteBouton: { fontSize: 14 },
  boutonLien: { alignSelf: "center", padding: 10 },
  chargement: {
    minHeight: 400,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    gap: 14,
  },
  texteChargement: { fontSize: 18, textAlign: "center" },
  erreur: { alignItems: "center", padding: 28, gap: 14 },
});
