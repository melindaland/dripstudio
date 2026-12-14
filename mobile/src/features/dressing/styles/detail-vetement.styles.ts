/** Styles de la fiche d'un vetement */

import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  ecran: { flex: 1 },
  imageZone: {
    height: 330,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  image: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
  boutonRetour: {
    position: "absolute",
    top: 16,
    left: 20,
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  boutonModifier: {
    position: "absolute",
    top: 16,
    right: 20,
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  contenu: { padding: 20, paddingBottom: 32, gap: 16 },
  titreLigne: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  titre: { flex: 1, fontSize: 23, letterSpacing: -0.4 },
  pastilles: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  stats: { flexDirection: "row", gap: 10 },
  stat: {
    flex: 1,
    minHeight: 66,
    borderWidth: 1,
    borderRadius: 18,
    padding: 12,
    justifyContent: "center",
    gap: 3,
  },
  valeurStat: { fontSize: 21 },
  libelleStat: { fontSize: 12 },
  centre: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
});
