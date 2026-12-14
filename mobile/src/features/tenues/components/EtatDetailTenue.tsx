/** Ce que la fiche d'une tenue affiche en chargement, en erreur ou introuvable */

import { router } from "expo-router";
import { ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { EcranErreur } from "@/components/feedback/EcranErreur";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/detail-tenue.styles";

type Props = {
  mode: "chargement" | "erreur" | "introuvable";
  onReessayer?: () => void;
};

export function EtatDetailTenue({ mode, onReessayer }: Props) {
  const { couleurs } = useTheme();

  if (mode === "erreur") {
    return (
      <EcranErreur
        titre="Tenue indisponible"
        description="Le détail de cette tenue n’a pas pu être chargé."
        actionPrincipale={{ libelle: "Réessayer", onPress: () => onReessayer?.() }}
        actionSecondaire={{ libelle: "Retour", onPress: () => router.back() }}
      />
    );
  }

  if (mode === "introuvable") {
    return (
      <EcranErreur
        titre="Tenue introuvable"
        description="Cette tenue n’est peut-être plus enregistrée."
        actionPrincipale={{ libelle: "Retour aux tenues", onPress: () => router.back() }}
        actionSecondaire={{ libelle: "Accueil", onPress: () => router.replace("/") }}
      />
    );
  }

  return (
    <SafeAreaView
      style={[styles.centre, { backgroundColor: couleurs.fond }]}
      edges={["top", "bottom"]}
    >
      <ActivityIndicator color={couleurs.lien} />
    </SafeAreaView>
  );
}
