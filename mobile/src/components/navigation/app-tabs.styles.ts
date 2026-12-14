/** Styles de la barre d'onglets */

import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  /**
   * Bouche les deux angles a l'exterieur des arrondis
   * Sans lui, le contenu qui defile apparait dans les coins
   */
  socle: {},
  barre: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 12,
  },
  /**
   * Hauteur egale au rayon : les cotes sont entierement avales par la courbe,
   * il ne reste aucun segment vertical droit le long de la barre
   */
  arc: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderTopWidth: 1,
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
