import { ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { COULEURS } from "@/constants/couleurs";
import { useCaptureVetement } from "@/features/ajouter/hooks/useCaptureVetement";
import { DetailsVetementForm } from "@/features/ajouter/components/DetailsVetementForm";
import { PhotoCaptureSection } from "@/features/ajouter/components/PhotoCaptureSection";
import { styles } from "./styles/capture.styles";

export default function AjouterScreen() {
  const capture = useCaptureVetement();
  const couleurDetectee =
    capture.couleurHex &&
    !COULEURS.some((couleur) => couleur.hex === capture.couleurHex)
      ? { nom: "Détectée", hex: capture.couleurHex }
      : null;
  const palette = couleurDetectee
    ? [couleurDetectee, ...COULEURS]
    : COULEURS;

  return (
    <SafeAreaView style={styles.conteneur} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.titre}>Ajouter un vêtement</Text>
        <Text style={styles.sousTitre}>
          Photographiez la pièce sur un fond uni
        </Text>
        <PhotoCaptureSection capture={capture} />
        <DetailsVetementForm capture={capture} palette={palette} />
      </ScrollView>
    </SafeAreaView>
  );
}
