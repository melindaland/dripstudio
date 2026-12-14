/** Carte d'un vetement dans la grille du dressing */

import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { BadgeUsage } from "@/components/ui/BadgeUsage";
import { infoBadgeUsage } from "@/features/dressing/utils/badgeUsage";
import type { Vetement } from "@/types/dressing";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/dressing.styles";
import { sourcePhoto } from "@/services/photo";

type Props = { vetement: Vetement };

export function CarteVetement({ vetement }: Props) {
  const { couleurs, familles } = useTheme();
  const usage = infoBadgeUsage(vetement);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Voir ${vetement.nom}`}
      onPress={() =>
        router.push({
          pathname: "/vetement/[id]",
          params: { id: String(vetement.id) },
        })
      }
      style={({ pressed }) => [styles.carte, pressed && { opacity: 0.85 }]}
    >
      <View style={[styles.zonePhoto, { backgroundColor: couleurs.sauge }]}>
        {vetement.photo_url ? (
          <Image
            source={sourcePhoto(vetement.photo_url)}
            contentFit="cover"
            style={styles.photo}
          />
        ) : (
          <Text
            style={[
              styles.legendePhoto,
              {
                color: couleurs.texteSecondaire,
                fontFamily: familles.corps,
              },
            ]}
          >
            Photo
          </Text>
        )}

        <View style={styles.badgeSurPhoto}>
          <BadgeUsage texte={usage.texte} accent={usage.accent} />
        </View>
      </View>

      <Text
        numberOfLines={1}
        style={[
          styles.nomVetement,
          { color: couleurs.texte, fontFamily: familles.corpsGras },
        ]}
      >
        {vetement.nom}
      </Text>

      <Text
        numberOfLines={1}
        style={[
          styles.categorieVetement,
          { color: couleurs.texteSecondaire, fontFamily: familles.corps },
        ]}
      >
        {vetement.categorie?.nom ?? "Catégorie inconnue"}
      </Text>
    </Pressable>
  );
}
