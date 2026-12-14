/** Pastille indiquant depuis combien de temps une piece n'a pas ete portee */

import { StyleSheet, Text, View } from "react-native";

import { sombre } from "@/theme/couleurs";
import { useTheme } from "@/theme/useTheme";

type Props = {
  texte: string;
  /** Lime pour les pieces jamais portees, pastille sombre sinon */
  accent?: boolean;
};

export function BadgeUsage({ texte, accent = false }: Props) {
  const { couleurs, familles } = useTheme();

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: accent ? couleurs.lime : sombre.surface2 },
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          styles.texte,
          {
            color: accent ? couleurs.surLime : sombre.texte,
            fontFamily: familles.corpsGras,
          },
        ]}
      >
        {texte}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  texte: {
    fontSize: 12,
    letterSpacing: -0.1,
  },
});
