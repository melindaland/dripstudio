import { useMemo } from "react";
import { router } from "expo-router";
import {
  ArrowLeft,
  Camera,
  Check,
  MediaImage,
  Shirt,
} from "iconoir-react-native";
import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";

import type { CaptureVetementController } from "@/features/ajouter/hooks/useCaptureVetement";
import { creerStylesCapture } from "@/features/ajouter/styles/capture.styles";
import { useTheme } from "@/theme/useTheme";
import { sourcePhoto } from "@/services/photo";

type Props = { capture: CaptureVetementController };

export function PhotoCaptureSection({ capture }: Props) {
  const { couleurs, familles } = useTheme();
  const styles = useMemo(
    () => creerStylesCapture(couleurs, familles),
    [couleurs, familles],
  );

  const libelleDetection =
    capture.sourceScan === "ia"
      ? "Détecté automatiquement"
      : capture.sourceScan === "couleur"
        ? "Couleur détectée"
        : "Détection automatique";

  function revenir() {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  return (
    <>
      <View style={styles.zonePhoto}>
        {capture.photoUri ? (
          <Image
            /**
             * Dès que le détourage a abouti, c'est lui qu'on montre :
             * l'aperçu correspond exactement à ce qui sera enregistré
             */
            source={sourcePhoto(capture.detourage?.url ?? capture.photoUri)}
            style={styles.photo}
            resizeMode={capture.detourage?.url ? "contain" : "cover"}
          />
        ) : (
          <View style={styles.contenuPhoto}>
            <Shirt
              width={44}
              height={44}
              color={couleurs.lien}
              strokeWidth={1.8}
            />
            <Text style={styles.instructionPhoto}>
              Capturer ou choisir une photo.
            </Text>
          </View>
        )}

        <View style={styles.entetePhoto}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Retour"
            onPress={revenir}
            style={({ pressed }) => [
              styles.boutonRetour,
              pressed && styles.presse,
            ]}
          >
            <ArrowLeft
              width={21}
              height={21}
              color={couleurs.texte}
              strokeWidth={1.8}
            />
          </Pressable>
          <Text style={styles.titrePhoto}>Ajouter une pièce</Text>
        </View>

        <View style={styles.badgeDetection}>
          <Check
            width={13}
            height={13}
            color={couleurs.lime}
            strokeWidth={1.8}
          />
          <Text style={styles.badgeDetectionTexte}>{libelleDetection}</Text>
        </View>

        {capture.scanEnCours && (
          <View style={styles.voile}>
            <ActivityIndicator size="large" color={couleurs.lime} />
            <Text style={styles.voileTexte}>Analyse du vêtement…</Text>
            <Text style={styles.voileDetail}>Cela prend quelques secondes</Text>
          </View>
        )}

        <View style={styles.actionsPhoto}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Prendre une photo"
            onPress={capture.prendrePhoto}
            style={({ pressed }) => [
              styles.actionPhoto,
              pressed && styles.presse,
            ]}
          >
            <Camera
              width={20}
              height={20}
              color={couleurs.boutonIcone}
              strokeWidth={1.8}
            />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Choisir dans la galerie"
            onPress={capture.choisirDansGalerie}
            style={({ pressed }) => [
              styles.actionGalerie,
              pressed && styles.presse,
            ]}
          >
            <MediaImage
              width={20}
              height={20}
              color={couleurs.texte}
              strokeWidth={1.8}
            />
          </Pressable>
        </View>
      </View>

      {capture.scanEnCours && (
        <View style={styles.bandeauScan}>
          <ActivityIndicator size="small" color={couleurs.lien} />
          <Text style={styles.bandeauTexte}>Reconnaissance en cours</Text>
        </View>
      )}

      {!capture.scanEnCours && capture.sourceScan === "ia" && (
        <View style={styles.bandeauReussi}>
          <Text style={styles.bandeauReussiTexte}>
            Champs remplis automatiquement, vérifiez-les.
          </Text>
        </View>
      )}

      {!capture.scanEnCours && capture.sourceScan === "couleur" && (
        <View style={styles.bandeauPartiel}>
          <Text style={styles.bandeauTexte}>
            Seule la couleur a été détectée, complétez le reste.
          </Text>
        </View>
      )}

      {!capture.scanEnCours &&
        capture.photoUri !== null &&
        capture.detourage?.reussi !== true && (
          <View style={styles.bandeauPartiel}>
            <Text style={styles.bandeauTexte}>
              Le détourage n’a pas abouti, l’enregistrement est bloqué. Reprenez
              la photo ou choisissez-en une autre.
            </Text>
          </View>
        )}
    </>
  );
}
