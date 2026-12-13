import { router } from "expo-router";
import { Plus } from "iconoir-react-native";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { EcranErreur } from "@/components/feedback/EcranErreur";
import { Bouton } from "@/components/ui/Bouton";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/dressing.styles";

type Props = {
  mode: "chargement" | "erreur" | "vide";
  recherche?: string;
  onReessayer?: () => void;
};

export function EtatDressing({ mode, recherche = "", onReessayer }: Props) {
  const { couleurs, familles } = useTheme();

  if (mode === "erreur") {
    return (
      <EcranErreur
        titre="Dressing indisponible"
        description="Impossible de charger votre dressing. Vérifiez votre connexion puis réessayez."
        actionPrincipale={{
          libelle: "Réessayer",
          onPress: () => onReessayer?.(),
        }}
        actionSecondaire={{
          libelle: "Accueil",
          onPress: () => router.replace("/"),
        }}
      />
    );
  }

  if (mode === "vide") {
    return (
      <View style={styles.vide}>
        <Text
          style={[
            styles.titreVide,
            { color: couleurs.texte, fontFamily: familles.titre },
          ]}
        >
          {recherche ? "Aucun résultat" : "Votre dressing est vide"}
        </Text>

        <Text
          style={[
            styles.texteVide,
            { color: couleurs.texteSecondaire, fontFamily: familles.corps },
          ]}
        >
          {recherche
            ? "Essayez un autre nom ou une autre catégorie."
            : "Photographiez une première pièce. À partir de trois pièces, je peux déjà vous composer une tenue."}
        </Text>

        {!recherche ? (
          <Bouton
            libelle="Ajouter ma première pièce"
            onPress={() => router.navigate("/ajouter")}
            icone={
              <Plus
                width={20}
                height={20}
                color={couleurs.boutonTexte}
                strokeWidth={2}
              />
            }
          />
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
      <Text
        style={{ color: couleurs.texteSecondaire, fontFamily: familles.corps }}
      >
        Chargement du dressing...
      </Text>
    </SafeAreaView>
  );
}
