import {
  ActivityIndicator,
  Image,
  Pressable,
  Text,
  View,
} from "react-native";

import type { CaptureVetementController } from "@/features/ajouter/hooks/useCaptureVetement";
import { styles } from "../styles/capture.styles";

const CONSEILS = [
  "Posez le vêtement sur un fond uni et contrasté",
  "Cadrez la pièce entière, à plat ou sur cintre",
  "Préférez la lumière du jour, sans flash ni contre-jour",
  "Un seul vêtement par photo",
];

type Props = { capture: CaptureVetementController };

export function PhotoCaptureSection({ capture }: Props) {
  return (
    <>
      <View style={styles.zonePhoto}>
        {capture.photoUri ? (
          <Image
            source={{ uri: capture.photoUri }}
            style={styles.photo}
            resizeMode="cover"
          />
        ) : (
          <Text style={styles.placeholder}>Aucune photo pour l’instant</Text>
        )}

        {capture.scanEnCours && (
          <View style={styles.voile}>
            <ActivityIndicator size="large" color="#FFFFFF" />
            <Text style={styles.voileTexte}>Analyse du vêtement…</Text>
            <Text style={styles.voileDetail}>
              Cela prend quelques secondes
            </Text>
          </View>
        )}
      </View>

      {capture.scanEnCours && (
        <View style={styles.bandeauScan}>
          <ActivityIndicator size="small" color="#574B60" />
          <Text style={styles.bandeauTexte}>Reconnaissance en cours</Text>
        </View>
      )}

      {!capture.scanEnCours && capture.sourceScan === "ia" && (
        <View style={styles.bandeauReussi}>
          <Text style={styles.bandeauReussiTexte}>
            ✓ Champs remplis automatiquement, vérifiez-les
          </Text>
        </View>
      )}

      {!capture.scanEnCours && capture.sourceScan === "couleur" && (
        <View style={styles.bandeauPartiel}>
          <Text style={styles.bandeauTexte}>
            Seule la couleur a été détectée, complétez le reste
          </Text>
        </View>
      )}

      <View style={styles.boutonsPhoto}>
        <Pressable
          style={styles.boutonPrincipal}
          onPress={capture.prendrePhoto}
        >
          <Text style={styles.boutonPrincipalTexte}>Prendre une photo</Text>
        </Pressable>
        <Pressable
          style={styles.boutonSecondaire}
          onPress={capture.choisirDansGalerie}
        >
          <Text style={styles.boutonSecondaireTexte}>
            Choisir dans la galerie
          </Text>
        </Pressable>
      </View>

      {!capture.photoUri && (
        <View style={styles.conseils}>
          <Text style={styles.conseilsTitre}>
            Pour une bonne reconnaissance
          </Text>
          {CONSEILS.map((conseil) => (
            <View key={conseil} style={styles.conseilLigne}>
              <Text style={styles.conseilPuce}>•</Text>
              <Text style={styles.conseilTexte}>{conseil}</Text>
            </View>
          ))}
        </View>
      )}
    </>
  );
}
