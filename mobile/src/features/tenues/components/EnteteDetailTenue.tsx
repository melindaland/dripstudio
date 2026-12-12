import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/detail-tenue.styles";

type Props = {
  titre: string;
  estFavori: boolean;
  onBasculerFavori: () => void;
};

export function EnteteDetailTenue({
  titre,
  estFavori,
  onBasculerFavori,
}: Props) {
  const { couleurs, familles } = useTheme();

  return (
    <View style={styles.entete}>
      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Retour"
      >
        <Text style={{ color: couleurs.texte, fontSize: 28 }}>‹</Text>
      </Pressable>

      <Text
        numberOfLines={1}
        style={[
          styles.titre,
          { color: couleurs.texte, fontFamily: familles.titre },
        ]}
      >
        {titre}
      </Text>

      <Pressable
        onPress={onBasculerFavori}
        accessibilityRole="button"
        accessibilityLabel={
          estFavori ? "Retirer des favoris" : "Ajouter aux favoris"
        }
      >
        <Text style={{ color: couleurs.lime, fontSize: 24 }}>
          {estFavori ? "♥" : "♡"}
        </Text>
      </Pressable>
    </View>
  );
}
