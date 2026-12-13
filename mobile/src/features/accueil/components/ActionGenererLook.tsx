import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { ArrowRight } from "iconoir-react-native";

import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/accueil.styles";

type Props = {
  meteoDisponible: boolean;
  generationEnCours: boolean;
  onGenerer: () => void;
};

export function ActionGenererLook({
  meteoDisponible,
  generationEnCours,
  onGenerer,
}: Props) {
  const { couleurs } = useTheme();

  return (
    <>
      <View style={styles.contenuLook}>
        <Text style={[styles.descriptionLook, { color: couleurs.texte }]}>
          Générez une tenue avec les pièces de votre dressing, adaptée à la
          météo du jour.
        </Text>

        <Pressable
          onPress={onGenerer}
          disabled={generationEnCours || !meteoDisponible}
          style={[styles.boutonLook, { backgroundColor: couleurs.texte }]}
        >
          {generationEnCours ? (
            <ActivityIndicator color={couleurs.lime} />
          ) : (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={[styles.texteBouton, { color: couleurs.fond }]}>Générer</Text>
              <ArrowRight width={18} height={18} color={couleurs.fond} strokeWidth={1.8} />
            </View>
          )}
        </Pressable>
      </View>

      <View
        style={[
          styles.apercuVide,
          { backgroundColor: couleurs.surface2 },
        ]}
      >
        <Text style={[styles.texteApercu, { color: couleurs.texte }]}>
          Aperçu
        </Text>
      </View>
    </>
  );
}
