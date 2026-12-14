/** Ce que l'onglet Tenues affiche quand il n'a pas de tenue a montrer */

import { router } from "expo-router";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { EcranErreur } from "@/components/feedback/EcranErreur";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/tenues.styles";

type Props = {
  mode: "chargement" | "erreur" | "vide";
  favorisSeulement?: boolean;
  onReessayer?: () => void;
};

export function EtatTenues({
  mode,
  favorisSeulement = false,
  onReessayer,
}: Props) {
  const { couleurs, familles } = useTheme();

  if (mode === "erreur") {
    return (
      <EcranErreur
        titre="Tenues indisponibles"
        description="Impossible de charger vos tenues. Vérifiez votre connexion puis réessayez."
        actionPrincipale={{ libelle: "Réessayer", onPress: () => onReessayer?.() }}
        actionSecondaire={{ libelle: "Accueil", onPress: () => router.replace("/") }}
      />
    );
  }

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
          {favorisSeulement
            ? "Aucune tenue favorite"
            : "Aucune tenue enregistrée"}
        </Text>
        <Text
          style={{
            color: couleurs.texteSecondaire,
            fontFamily: familles.corps,
            textAlign: "center",
          }}
        >
          {favorisSeulement
            ? "Ajoutez une tenue à vos favoris depuis son détail."
            : "Générez un look et enregistrez-le pour le retrouver ici."}
        </Text>
        {!favorisSeulement ? (
          <Pressable
            onPress={() => router.navigate("/")}
            style={[styles.bouton, { backgroundColor: couleurs.texte }]}
          >
            <Text style={{ color: couleurs.fond, fontFamily: familles.corpsGras }}>
              Aller à l’accueil
            </Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[styles.centre, { backgroundColor: couleurs.fond }]}
      edges={["top", "bottom"]}
    >
      <ActivityIndicator color={couleurs.lien} />
      <Text style={{ color: couleurs.texteSecondaire, fontFamily: familles.corps }}>
        Chargement des tenues…
      </Text>
    </SafeAreaView>
  );
}
