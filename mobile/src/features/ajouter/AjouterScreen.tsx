/** Ecran d'ajout d'un vetement : photo, scan puis formulaire */

import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Bouton } from "@/components/ui/Bouton";
import { COULEURS } from "@/constants/couleurs-vetements";
import { DetailsVetementForm } from "@/features/ajouter/components/DetailsVetementForm";
import { PhotoCaptureSection } from "@/features/ajouter/components/PhotoCaptureSection";
import { useCaptureVetement } from "@/features/ajouter/hooks/useCaptureVetement";
import { useStylesCapture } from "@/features/ajouter/hooks/useStylesCapture";

export default function AjouterScreen() {
  const capture = useCaptureVetement();
  const { couleurs, familles, styles } = useStylesCapture();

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
