import { Image } from "expo-image";
import { ArrowLeft, EditPencil } from "iconoir-react-native";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import type { Vetement } from "@/types/dressing";
import { useTheme } from "@/theme/useTheme";
import { useCompact } from "@/theme/useCompact";
import { styles } from "../styles/detail-vetement.styles";
import { sourcePhoto } from "@/services/photo";

type Props = {
  vetement: Vetement;
};

export function PhotoDetailVetement({ vetement }: Props) {
  const { couleurs, familles } = useTheme();
  const compact = useCompact();

  return (
    <View style={[styles.imageZone, { backgroundColor: couleurs.sauge }, compact && { height: 240 }]}>
      {vetement.photo_url ? (
        <Image
          source={sourcePhoto(vetement.photo_url)}
          contentFit="cover"
          style={styles.image}
        />
      ) : (
        <Text style={{ color: couleurs.texteSecondaire, fontFamily: familles.corps }}>
          Photo du vêtement
        </Text>
      )}

      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Retour au dressing"
        style={[styles.boutonRetour, { backgroundColor: couleurs.surface }]}
      >
        <ArrowLeft width={22} height={22} color={couleurs.texte} strokeWidth={1.8} />
      </Pressable>

      <Pressable
        onPress={() =>
          router.push({
            pathname: "/modifier-vetement/[id]",
            params: { id: String(vetement.id) },
          })
        }
        accessibilityRole="button"
        accessibilityLabel="Modifier ce vêtement"
        style={[styles.boutonModifier, { backgroundColor: couleurs.surface }]}
      >
        <EditPencil width={20} height={20} color={couleurs.texte} strokeWidth={1.8} />
      </Pressable>

      {vetement.photo_url ? (
        <Text style={[styles.legendePhoto, { color: couleurs.surface }]}>
          Photo du vêtement
        </Text>
      ) : null}
    </View>
  );
}
