import { useMemo } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Bouton } from "@/components/ui/Bouton";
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
        <Bouton
          libelle="Ajouter au dressing"
          pleineLargeur
          desactive={!capture.formulaireComplet}
          chargement={capture.envoiEnCours}
          onPress={capture.enregistrer}
        />
      </View>
    </SafeAreaView>
  );
}
