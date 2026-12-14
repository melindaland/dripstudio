/** Remplacement de la photo, a la modification */

import { Image } from "expo-image";
import { router } from "expo-router";
import { ArrowLeft, Camera, MediaImage, Shirt } from "iconoir-react-native";
import { Pressable, Text, View } from "react-native";

import { useTheme } from "@/theme/useTheme";
import { sourcePhoto } from "@/services/photo";
import { useCompact } from "@/theme/useCompact";
import { styles } from "../styles/modifier-vetement.styles";

type Props = {
  photoUri: string | null;
  photoRemplacee: boolean;
  onPhotoCamera: () => void;
  onPhotoGalerie: () => void;
};

export function PhotoEditionSection({
  photoUri,
  photoRemplacee,
  onPhotoCamera,
  onPhotoGalerie,
}: Props) {
  const { couleurs, familles } = useTheme();
  const compact = useCompact();

  return (
    <View style={[styles.zonePhoto, { backgroundColor: couleurs.sauge }, compact && { height: 200 }]}>
      {photoUri ? (
        <Image source={sourcePhoto(photoUri)} contentFit="cover" style={styles.photo} />
      ) : (
        <View style={styles.contenuPhoto}>
          <Shirt width={42} height={42} color={couleurs.lien} strokeWidth={1.8} />
          <Text style={{ color: couleurs.texteSecondaire, fontFamily: familles.corps }}>
            Aucune photo
          </Text>
        </View>
      )}

      <View style={styles.entetePhoto}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Retour au vêtement"
          style={[styles.boutonPhoto, { backgroundColor: couleurs.surface }]}
        >
          <ArrowLeft width={20} height={20} color={couleurs.texte} strokeWidth={1.8} />
        </Pressable>
        <Text style={[styles.titrePhoto, { color: couleurs.texte, fontFamily: familles.titre }]}>
          Modifier une pièce
        </Text>
      </View>

      <Text style={[styles.legendePhoto, { color: couleurs.surface, fontFamily: familles.corps }]}>
        {photoRemplacee ? "Nouvelle photo sélectionnée" : "Photo actuelle"}
      </Text>

      <View style={styles.actionsPhoto}>
        <Pressable
          onPress={onPhotoCamera}
          accessibilityRole="button"
          accessibilityLabel="Remplacer avec une photo"
          style={[styles.boutonPhoto, { backgroundColor: couleurs.boutonFond }]}
        >
          <Camera width={20} height={20} color={couleurs.boutonIcone} strokeWidth={1.8} />
        </Pressable>
        <Pressable
          onPress={onPhotoGalerie}
          accessibilityRole="button"
          accessibilityLabel="Remplacer depuis la galerie"
          style={[styles.boutonPhoto, { backgroundColor: couleurs.surface }]}
        >
          <MediaImage width={20} height={20} color={couleurs.texte} strokeWidth={1.8} />
        </Pressable>
      </View>
    </View>
  );
}
