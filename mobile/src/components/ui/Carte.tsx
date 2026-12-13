import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { useTheme } from "@/theme/useTheme";

export type VarianteCarte = "surface" | "sauge" | "creuse";

type Props = {
  children: ReactNode;
  variante?: VarianteCarte;
  /** Rayon large pour les grands blocs, resserre pour les vignettes */
  rayon?: number;
  sansPadding?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Carte({
  children,
  variante = "surface",
  rayon = 24,
  sansPadding = false,
  style,
}: Props) {
  const { couleurs } = useTheme();

  const fond =
    variante === "sauge"
      ? couleurs.sauge
      : variante === "creuse"
        ? "transparent"
        : couleurs.surface;

  return (
    <View
      style={[
        styles.carte,
        {
          backgroundColor: fond,
          borderRadius: rayon,
          borderColor: couleurs.bordure,
          borderStyle: variante === "creuse" ? "dashed" : "solid",
          borderWidth: variante === "sauge" ? 0 : 1,
        },
        !sansPadding && styles.padding,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    overflow: "hidden",
  },
  padding: {
    padding: 16,
  },
});
