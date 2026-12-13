import { Image } from "expo-image";
import { router } from "expo-router";
import { HeartSolid } from "iconoir-react-native";
import { Pressable, Text, View } from "react-native";

import type { Tenue } from "@/types/tenues";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/looks-enregistres.styles";
import { sourcePhoto } from "@/services/photo";

type Props = { tenue: Tenue };

export function CarteLookEnregistre({ tenue }: Props) {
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
      accessibilityRole="button"
      accessibilityLabel={`Voir le détail de ${titre}`}
      style={({ pressed }) => [styles.carte, pressed && { opacity: 0.78 }]}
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
      </View>

      <Text
        numberOfLines={1}
        style={{ color: couleurs.texte, fontFamily: familles.corpsGras }}
      >
        {titre}
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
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
        {tenue.est_favori ? (
          <HeartSolid width={13} height={13} color={couleurs.lien} strokeWidth={1.7} />
        ) : null}
      </View>
    </Pressable>
  );
}
