/** Interrupteur clair, sombre ou automatique */

import { HalfMoon, SunLight } from "iconoir-react-native";
import { Pressable, StyleSheet, View } from "react-native";

import { usePreferenceTheme } from "@/theme/PreferenceTheme";
import { useTheme } from "@/theme/useTheme";

/**
 * Personne choisit deja clair ou sombre
 */
const SEGMENTS = [
  { mode: "clair", libelle: "Apparence claire", Icone: SunLight },
  { mode: "sombre", libelle: "Apparence sombre", Icone: HalfMoon },
] as const;

type Props = {
  surFondSombre?: boolean;
};

export function BasculeTheme({ surFondSombre = false }: Props) {
  const { definirMode, sombreActif } = usePreferenceTheme();
  const { couleurs } = useTheme();

  const fondPiste = surFondSombre
    ? couleurs.surfaceSurEncre
    : couleurs.surface2;
  const couleurInactive = surFondSombre
    ? couleurs.surEncreDoux
    : couleurs.ongletInactif;

  return (
    <View
      style={[styles.piste, { backgroundColor: fondPiste }]}
      accessibilityRole="radiogroup"
      accessibilityLabel="Apparence de l'application"
    >
      {SEGMENTS.map(({ mode: valeur, libelle, Icone }) => {
        const actif = valeur === "sombre" ? sombreActif : !sombreActif;

        return (
          <Pressable
            key={valeur}
            onPress={() => definirMode(valeur)}
            accessibilityRole="radio"
            accessibilityState={{ selected: actif }}
            accessibilityLabel={libelle}
            hitSlop={4}
            style={({ pressed }) => [
              styles.segment,
              actif && { backgroundColor: couleurs.lime },
              pressed && styles.presse,
            ]}
          >
            <Icone
              width={17}
              height={17}
              color={actif ? couleurs.surLime : couleurInactive}
              strokeWidth={1.9}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  piste: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    padding: 3,
    borderRadius: 999,
  },
  segment: {
    width: 32,
    height: 32,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  presse: {
    opacity: 0.6,
  },
});
