/** Petite etiquette ronde, utilisee pour les filtres et les informations breves */

import { Pressable, StyleSheet, Text, View } from "react-native";
import type { ReactNode } from "react";

import { useTheme } from "@/theme/useTheme";

type Props = {
  libelle: string;
  actif?: boolean;
  accent?: boolean;
  petite?: boolean;
  icone?: ReactNode;
  onPress?: () => void;
};

export function Pastille({
  libelle,
  actif = false,
  accent = false,
  petite = false,
  icone,
  onPress,
}: Props) {
  const { couleurs, familles } = useTheme();

  const retenue = actif || accent;

  const fond = accent
    ? couleurs.lime
    : actif
      ? couleurs.boutonFond
      : couleurs.surface;

  const teinte = accent
    ? couleurs.surLime
    : actif
      ? couleurs.boutonTexte
      : couleurs.texte;

  const contenu = (
    <>
      {icone}
      <Text
        numberOfLines={1}
        style={[
          petite ? styles.texteSmall : styles.texte,
          { color: teinte, fontFamily: familles.corpsMoyen },
        ]}
      >
        {libelle}
      </Text>
    </>
  );

  const apparence = [
    petite ? styles.pastillePetite : styles.pastille,
    {
      backgroundColor: fond,
      borderColor: retenue ? fond : couleurs.bordure,
    },
  ];

  if (!onPress) {
    return <View style={apparence}>{contenu}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: retenue }}
      style={({ pressed }) => [...apparence, pressed && styles.presse]}
    >
      {contenu}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pastille: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  pastillePetite: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  texte: {
    fontSize: 14,
    letterSpacing: -0.1,
  },
  texteSmall: {
    fontSize: 13,
    letterSpacing: -0.1,
  },
  presse: {
    opacity: 0.7,
  },
});
