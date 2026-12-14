/** En-tete de la fiche d'une tenue : retour et favori */

import { router } from "expo-router";
import { ArrowLeft, Heart, HeartSolid } from "iconoir-react-native";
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
  const IconeFavori = estFavori ? HeartSolid : Heart;

  return (
    <View style={styles.entete}>
      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Retour"
      >
        <ArrowLeft
          width={22}
          height={22}
          color={couleurs.texte}
          strokeWidth={1.8}
        />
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
        <IconeFavori
          width={23}
          height={23}
          color={couleurs.lime}
          strokeWidth={1.8}
        />
      </Pressable>
    </View>
  );
}
