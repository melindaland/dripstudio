import { Image } from "expo-image";
import { router } from "expo-router";
import { HeartSolid } from "iconoir-react-native";
import { Pressable, Text, View } from "react-native";

import type { Tenue } from "@/types/tenues";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/tenues.styles";
import { sourcePhoto } from "@/services/photo";

type Props = { tenue: Tenue };

export function CarteTenue({ tenue }: Props) {
  const { couleurs, familles } = useTheme();
  const titre =
    tenue.nom ||
    tenue.pieces
      .slice(0, 2)
      .map((piece) => piece.nom)
      .join(" · ") ||
    "Look enregistré";

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/tenue/[id]",
          params: { id: String(tenue.id) },
        })
      }
      style={[styles.carte, { backgroundColor: couleurs.surface }]}
    >
      <View
        style={[styles.photoZone, { backgroundColor: couleurs.sauge }]}
      >
        {tenue.pieces[0]?.photo_url ? (
          <Image
            source={sourcePhoto(tenue.pieces[0].photo_url)}
            contentFit="cover"
            style={styles.photo}
          />
        ) : (
          <Text
            style={{
              color: couleurs.texteSecondaire,
              fontFamily: familles.corps,
            }}
          >
            Aperçu
          </Text>
        )}
        {tenue.est_favori && (
          <HeartSolid width={18} height={18} color={couleurs.lime} strokeWidth={1.8} style={styles.coeur} />
        )}
      </View>

      <Text
        numberOfLines={1}
        style={{
          color: couleurs.texte,
          fontFamily: familles.corpsGras,
        }}
      >
        {titre}
      </Text>
      <Text
        numberOfLines={1}
        style={{
          color: couleurs.texteSecondaire,
          fontFamily: familles.corps,
          fontSize: 12,
        }}
      >
        {tenue.pieces.length} pièces
        {tenue.contexte.temperature != null
          ? ` · ${Math.round(Number(tenue.contexte.temperature))}°`
          : ""}
      </Text>
    </Pressable>
  );
}
