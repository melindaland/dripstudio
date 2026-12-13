import { useMemo } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { COULEURS } from "@/constants/couleurs-vetements";
import { DetailsVetementForm } from "@/features/ajouter/components/DetailsVetementForm";
import { PhotoCaptureSection } from "@/features/ajouter/components/PhotoCaptureSection";
import { useCaptureVetement } from "@/features/ajouter/hooks/useCaptureVetement";
import { creerStylesCapture } from "@/features/ajouter/styles/capture.styles";
import { useTheme } from "@/theme/useTheme";

export default function AjouterScreen() {
  const capture = useCaptureVetement();
  const { couleurs, familles } = useTheme();
  const styles = useMemo(
    () => creerStylesCapture(couleurs, familles),
    [couleurs, familles],
  );

  const couleurDetectee =
    capture.couleurHex &&
    !COULEURS.some((couleur) => couleur.hex === capture.couleurHex)
      ? { nom: "Détectée", hex: capture.couleurHex }
      : null;
  const palette = couleurDetectee
    ? [couleurDetectee, ...COULEURS]
    : COULEURS;
  const boutonDesactive = !capture.formulaireComplet || capture.envoiEnCours;

  return (
    <SafeAreaView style={styles.conteneur} edges={["top", "bottom"]}>
      <ScrollView
        style={styles.defilement}
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
      >
        <PhotoCaptureSection capture={capture} />
        <DetailsVetementForm capture={capture} palette={palette} />
      </ScrollView>

      <View style={styles.pied}>
        <Pressable
          accessibilityRole="button"
          disabled={boutonDesactive}
          onPress={capture.enregistrer}
          style={({ pressed }) => [
            styles.boutonValider,
            boutonDesactive && styles.boutonValiderDesactive,
            pressed && !boutonDesactive && styles.presse,
          ]}
        >
          {capture.envoiEnCours ? (
            <ActivityIndicator color={couleurs.texteSecondaire} />
          ) : (
            <Text
              style={[
                styles.boutonValiderTexte,
                boutonDesactive && styles.boutonValiderTexteDesactive,
              ]}
            >
              Ajouter au dressing
            </Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
