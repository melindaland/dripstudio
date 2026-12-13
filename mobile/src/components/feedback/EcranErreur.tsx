import { WarningCircle } from "iconoir-react-native";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "@/theme/useTheme";
import { creerStylesErreurs } from "./erreurs.styles";

type Action = {
  libelle: string;
  onPress: () => void;
};

type Props = {
  titre: string;
  description: string;
  actionPrincipale: Action;
  actionSecondaire?: Action;
};

export function EcranErreur({
  titre,
  description,
  actionPrincipale,
  actionSecondaire,
}: Props) {
  const { couleurs, familles } = useTheme();
  const styles = creerStylesErreurs(couleurs, familles);

  return (
    <SafeAreaView style={styles.ecran} edges={["top", "bottom"]}>
      <View style={styles.contenu}>
        <View style={[styles.iconeFond, { backgroundColor: couleurs.surface2 }]}>
          <WarningCircle width={36} height={36} color={couleurs.lien} strokeWidth={1.8} />
        </View>
        <Text style={styles.titre}>{titre}</Text>
        <Text style={styles.description}>{description}</Text>
        <Pressable
          onPress={actionPrincipale.onPress}
          accessibilityRole="button"
          style={[styles.boutonPrincipal, { backgroundColor: couleurs.boutonFond }]}
        >
          <Text style={[styles.texteBoutonPrincipal, { color: couleurs.boutonTexte }]}>
            {actionPrincipale.libelle}
          </Text>
        </Pressable>
        {actionSecondaire ? (
          <Pressable
            onPress={actionSecondaire.onPress}
            accessibilityRole="button"
            style={styles.boutonSecondaire}
          >
            <Text style={styles.texteBoutonSecondaire}>
              {actionSecondaire.libelle}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
