/** En-tete colore a coins arrondis, utilise en haut des ecrans */

import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { useTheme } from "@/theme/useTheme";

type Props = {
  children: ReactNode;
  /** Les planches arrondissent le bas seul, le bloc touche les deux bords */
  rayonBas?: number;
  style?: StyleProp<ViewStyle>;
};

export function EnteteEncre({ children, rayonBas = 28, style }: Props) {
  const { couleurs, sombreActif } = useTheme();

  /**
   * En apparence claire le bloc est un aplat encre qui tranche sur le lin
   * En sombre il garde la couleur de la page et se contente d'un arc
   * Un aplat y serait a deux points du fond, donc invisible
   */
  const sansAplat = sombreActif;

  return (
    <View
      style={[
        styles.bloc,
        {
          backgroundColor: sansAplat ? couleurs.fond : couleurs.encre,
          borderBottomLeftRadius: rayonBas,
          borderBottomRightRadius: rayonBas,
        },
        style,
      ]}
    >
      {children}

      {sansAplat ? (
        <View
          pointerEvents="none"
          style={[
            styles.arc,
            {
              // Hauteur egale au rayon : les cotes sont entierement avales
              // par la courbe, il ne reste aucun segment vertical droit
              height: rayonBas,
              borderBottomLeftRadius: rayonBas,
              borderBottomRightRadius: rayonBas,
              borderColor: couleurs.bordure,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: {
    paddingTop: 20,
    paddingBottom: 22,
    paddingHorizontal: 20,
    gap: 18,
  },
  arc: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
  },
});
