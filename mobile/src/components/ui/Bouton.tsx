/** Bouton de l'application, en quatre variantes */

import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useTheme } from "@/theme/useTheme";

export type VarianteBouton =
  | "principal"
  | "secondaire"
  | "destructif"
  | "accent";

type Props = {
  libelle: string;
  variante?: VarianteBouton;
  /** Les boutons de bas d'ecran occupent toute la largeur sur les maquettes */
  pleineLargeur?: boolean;
  compact?: boolean;
  icone?: ReactNode;
  iconeADroite?: boolean;
  desactive?: boolean;
  chargement?: boolean;
  onPress?: () => void;
};

export function Bouton({
  libelle,
  variante = "principal",
  pleineLargeur = false,
  compact = false,
  icone,
  iconeADroite = false,
  desactive = false,
  chargement = false,
  onPress,
}: Props) {
  const { couleurs, familles } = useTheme();

  const fond =
    variante === "principal"
      ? couleurs.boutonFond
      : variante === "accent"
        ? couleurs.lime
        : couleurs.surface;

  const teinte =
    variante === "principal"
      ? couleurs.boutonTexte
      : variante === "accent"
        ? couleurs.surLime
        : variante === "destructif"
          ? couleurs.danger
          : couleurs.texte;

  const borde = variante === "secondaire" || variante === "destructif";

  const inerte = desactive || chargement;

  return (
    <Pressable
      onPress={onPress}
      disabled={inerte}
      accessibilityRole="button"
      accessibilityState={{ disabled: inerte, busy: chargement }}
      accessibilityLabel={libelle}
      style={({ pressed }) => [
        compact ? styles.boutonCompact : styles.bouton,
        {
          backgroundColor: fond,
          borderColor: borde ? couleurs.bordure : fond,
        },
        pleineLargeur && styles.pleineLargeur,
        pressed && styles.presse,
        inerte && styles.inerte,
      ]}
    >
      {chargement ? (
        <ActivityIndicator color={teinte} />
      ) : (
        <View style={[styles.contenu, iconeADroite && styles.contenuInverse]}>
          {icone}
          <Text
            numberOfLines={1}
            style={[
              compact ? styles.libelleCompact : styles.libelle,
              { color: teinte, fontFamily: familles.corpsGras },
            ]}
          >
            {libelle}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: {
    minHeight: 56,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  boutonCompact: {
    minHeight: 44,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pleineLargeur: {
    alignSelf: "stretch",
  },
  contenu: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  contenuInverse: {
    flexDirection: "row-reverse",
  },
  libelle: {
    fontSize: 16,
    letterSpacing: -0.2,
  },
  libelleCompact: {
    fontSize: 15,
    letterSpacing: -0.2,
  },
  presse: {
    opacity: 0.8,
  },
  inerte: {
    opacity: 0.45,
  },
});
