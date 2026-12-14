/** Encart de conseil, avec son icone */

import { SparksSolid } from "iconoir-react-native";
import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/theme/useTheme";

type Props = {
  accroche?: string;
  texte: string;
  avecIcone?: boolean;
};

export function BlocConseil({ accroche, texte, avecIcone = true }: Props) {
  const { couleurs, familles, sombreActif } = useTheme();
  const fond = sombreActif ? couleurs.surface2 : couleurs.texte;
  const teinte = sombreActif ? couleurs.texte : couleurs.fond;

  return (
    <View style={[styles.bloc, { backgroundColor: fond }]}>
      {avecIcone ? (
        <SparksSolid
          width={18}
          height={18}
          color={couleurs.lime}
          style={styles.icone}
        />
      ) : null}

      <Text
        style={[styles.texte, { color: teinte, fontFamily: familles.corps }]}
      >
        {accroche ? (
          <Text
            style={{ color: couleurs.lime, fontFamily: familles.corpsGras }}
          >
            {accroche}{" "}
          </Text>
        ) : null}
        {texte}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderRadius: 16,
  },
  icone: {
    // Aligne l'etincelle sur la premiere ligne
    marginTop: 1,
  },
  texte: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: -0.1,
  },
});
