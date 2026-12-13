import { HalfMoon, SmartphoneDevice, SunLight } from "iconoir-react-native";
import { Pressable, StyleSheet, View } from "react-native";

import { sombre } from "@/theme/couleurs";
import { usePreferenceTheme, type ModeTheme } from "@/theme/PreferenceTheme";
import { useTheme } from "@/theme/useTheme";

const SEGMENTS = [
  { mode: "systeme", libelle: "Suivre le téléphone", Icone: SmartphoneDevice },
  { mode: "clair", libelle: "Apparence claire", Icone: SunLight },
  { mode: "sombre", libelle: "Apparence sombre", Icone: HalfMoon },
] as const satisfies readonly {
  mode: ModeTheme;
  libelle: string;
  Icone: unknown;
}[];

type Props = {
  /** A poser quand la bascule est sur un en tete encre, comme sur le profil */
  surFondSombre?: boolean;
};

export function BasculeTheme({ surFondSombre = false }: Props) {
  const { mode, definirMode } = usePreferenceTheme();
  const { couleurs } = useTheme();

  /**
   * Sur un en tete encre la piste doit rester sombre meme en apparence claire
   * On emprunte alors les jetons de la palette sombre, jamais un hex ecrit ici
   */
  const fondPiste = surFondSombre ? sombre.surface2 : couleurs.surface2;
  const couleurInactive = surFondSombre
    ? sombre.ongletInactif
    : couleurs.ongletInactif;

  return (
    <View
      style={[styles.piste, { backgroundColor: fondPiste }]}
      accessibilityRole="radiogroup"
      accessibilityLabel="Apparence de l'application"
    >
      {SEGMENTS.map(({ mode: valeur, libelle, Icone }) => {
        const actif = mode === valeur;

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
