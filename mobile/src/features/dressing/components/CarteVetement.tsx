import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { badgeUsage } from "@/features/dressing/utils/badgeUsage";
import type { Vetement } from "@/types/dressing";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/dressing.styles";
import { sourcePhoto } from "@/services/photo";

type Props = { vetement: Vetement };

export function CarteVetement({ vetement }: Props) {
  const { couleurs, familles } = useTheme();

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
      style={({ pressed }) => [
        styles.carte,
        { backgroundColor: couleurs.surface },
        pressed && { opacity: 0.85 },
      ]}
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
            style={{
              color: couleurs.texteSecondaire,
              fontFamily: familles.corps,
            }}
          >
            Photo
          </Text>
        )}
      </View>

      <Text
        numberOfLines={1}
        style={{
          color: couleurs.texte,
          fontFamily: familles.corpsGras,
          fontSize: 14,
        }}
      >
        {vetement.nom}
      </Text>

      <Text
        numberOfLines={1}
        style={{
          color: couleurs.texteSecondaire,
          fontFamily: familles.corps,
          fontSize: 12,
        }}
      >
        {vetement.categorie?.nom ?? "Catégorie inconnue"}
        {vetement.couleur_hex ? ` · ${vetement.couleur_hex}` : ""}
      </Text>

      <Text
        style={[
          styles.badge,
          {
            backgroundColor: vetement.usage.jamais_porte
              ? couleurs.lime
              : couleurs.surface2,
            color: couleurs.texte,
            fontFamily: familles.corpsGras,
          },
        ]}
      >
        {badgeUsage(vetement)}
      </Text>
    </Pressable>
  );
}
