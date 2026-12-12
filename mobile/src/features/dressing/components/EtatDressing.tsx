import { router } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/dressing.styles";

type Props = {
  mode: "chargement" | "erreur" | "vide";
  recherche?: string;
  onReessayer?: () => void;
};

export function EtatDressing({ mode, recherche = "", onReessayer }: Props) {
  const { couleurs, familles } = useTheme();

  if (mode === "vide") {
    return (
      <View style={styles.vide}>
        <Text
          style={{
            color: couleurs.texte,
            fontFamily: familles.titre,
            fontSize: 20,
            textAlign: "center",
          }}
        >
          {recherche ? "Aucun résultat" : "Votre dressing est vide"}
        </Text>
        <Text
          style={{
            color: couleurs.texteSecondaire,
            fontFamily: familles.corps,
            fontSize: 14,
            textAlign: "center",
            lineHeight: 21,
          }}
        >
          {recherche
            ? "Essayez un autre nom ou une autre catégorie."
            : "Ajoutez une première pièce pour composer vos looks."}
        </Text>
        {!recherche && (
          <Pressable
            onPress={() => router.navigate("/ajouter")}
            style={[
              styles.boutonPrincipal,
              { backgroundColor: couleurs.texte },
            ]}
          >
            <Text
              style={{
                color: couleurs.fond,
                fontFamily: familles.corpsGras,
              }}
            >
              Ajouter un vêtement
            </Text>
          </Pressable>
        )}
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[styles.centre, { backgroundColor: couleurs.fond }]}
      edges={["top"]}
    >
      {mode === "chargement" ? (
        <>
          <ActivityIndicator color={couleurs.lien} />
          <Text
            style={{
              color: couleurs.texteSecondaire,
              fontFamily: familles.corps,
            }}
          >
            Chargement du dressing…
          </Text>
        </>
      ) : (
        <>
          <Text
            style={{
              color: couleurs.texte,
              fontFamily: familles.titre,
              fontSize: 22,
            }}
          >
            Dressing indisponible
          </Text>
          <Text
            style={{
              color: couleurs.texteSecondaire,
              fontFamily: familles.corps,
            }}
          >
            Vérifiez que l’API est démarrée et que l’adresse réseau est correcte.
          </Text>
          <Pressable onPress={onReessayer}>
            <Text
              style={{
                color: couleurs.lien,
                fontFamily: familles.corpsGras,
              }}
            >
              Réessayer
            </Text>
          </Pressable>
        </>
      )}
    </SafeAreaView>
  );
}
