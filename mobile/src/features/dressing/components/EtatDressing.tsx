/** Ce que le dressing affiche quand il n'a rien a montrer */

import { router } from "expo-router";
import { Plus } from "iconoir-react-native";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { EcranErreur } from "@/components/feedback/EcranErreur";
import { Bouton } from "@/components/ui/Bouton";
import { useTheme } from "@/theme/useTheme";
import type { Filtre } from "@/types/dressing";
import { styles } from "../styles/dressing.styles";

type Props = {
  mode: "chargement" | "erreur" | "vide";
  recherche?: string;
  filtre?: Filtre;
  onReessayer?: () => void;
};

/**
 * Trois raisons differentes de ne rien afficher, trois messages
 *
 * Proposer d ajouter une premiere piece alors que le dressing est plein
 * mais qu aucune piece ne passe le filtre serait trompeur
 */
function messageVide(recherche: string, filtre: Filtre) {
  if (recherche) {
    return {
      titre: "Aucun résultat",
      texte: "Essayez un autre nom ou une autre catégorie.",
      proposerAjout: false,
    };
  }

  if (filtre === "oubliees") {
    return {
      titre: "Aucune pièce oubliée",
      texte: "Toutes vos pièces ont été portées récemment.",
      proposerAjout: false,
    };
  }

  if (filtre !== "tous") {
    return {
      titre: "Aucune pièce ici",
      texte: "Aucune pièce de votre dressing ne correspond à ce filtre.",
      proposerAjout: false,
    };
  }

  return {
    titre: "Votre dressing est vide",
    texte:
      "Photographiez une première pièce. À partir de trois pièces, je peux déjà vous composer une tenue.",
    proposerAjout: true,
  };
}

export function EtatDressing({
  mode,
  recherche = "",
  filtre = "tous",
  onReessayer,
}: Props) {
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
    const message = messageVide(recherche, filtre);

    return (
      <View style={styles.vide}>
        <Text
          style={[
            styles.titreVide,
            { color: couleurs.texte, fontFamily: familles.titre },
          ]}
        >
          {message.titre}
        </Text>

        <Text
          style={[
            styles.texteVide,
            { color: couleurs.texteSecondaire, fontFamily: familles.corps },
          ]}
        >
          {message.texte}
        </Text>

        {message.proposerAjout ? (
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
