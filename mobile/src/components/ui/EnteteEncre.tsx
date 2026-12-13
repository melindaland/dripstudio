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
   * En sombre il garde la couleur de la page et se contente d'un filet
   * Un aplat y serait a deux points du fond, donc invisible
   *
   * Le filet suit les coins arrondis, il sort donc en ligne courbe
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
          borderBottomWidth: sansAplat ? 1 : 0,
          borderBottomColor: couleurs.bordure,
        },
        style,
      ]}
    >
      {children}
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
});
