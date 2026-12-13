import { useMemo } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";

import { COULEURS } from "@/constants/couleurs-vetements";
import { DetailsVetementForm } from "@/features/ajouter/components/DetailsVetementForm";
import { OptionsMeteoVetement } from "@/features/ajouter/components/OptionsMeteoVetement";
import { PhotoEditionSection } from "@/features/ajouter/components/PhotoEditionSection";
import { useModifierVetement } from "@/features/ajouter/hooks/useModifierVetement";
import { creerStylesCapture } from "@/features/ajouter/styles/capture.styles";
import { styles as editStyles } from "@/features/ajouter/styles/modifier-vetement.styles";
import { useTheme } from "@/theme/useTheme";

export default function ModifierVetementScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const edition = useModifierVetement(id);
  const { couleurs, familles } = useTheme();
  const styles = useMemo(
    () => creerStylesCapture(couleurs, familles),
    [couleurs, familles],
  );

  if (edition.vetementQuery.isError || edition.categoriesQuery.isError) {
    return (
      <View style={[editStyles.centre, { backgroundColor: couleurs.fond }]}>
        <Text style={{ color: couleurs.texte, fontFamily: familles.corpsGras }}>
          Impossible de charger ce vêtement.
        </Text>
      </View>
    );
  }

  if (edition.vetementQuery.isLoading || edition.categoriesQuery.isLoading || !edition.formulairePret) {
    return (
      <View style={[editStyles.centre, { backgroundColor: couleurs.fond }]}>
        <ActivityIndicator color={couleurs.lien} />
        <Text style={{ color: couleurs.texteSecondaire, fontFamily: familles.corps }}>
          Chargement du vêtement…
        </Text>
      </View>
    );
  }

  if (!edition.vetement) {
    return (
      <View style={[editStyles.centre, { backgroundColor: couleurs.fond }]}>
        <Text style={{ color: couleurs.texte, fontFamily: familles.corpsGras }}>
          Impossible de charger ce vêtement.
        </Text>
      </View>
    );
  }

  const couleurPersonnalisee =
    edition.formulaire.couleurHex &&
    !COULEURS.some((couleur) => couleur.hex === edition.formulaire.couleurHex)
      ? { nom: "Actuelle", hex: edition.formulaire.couleurHex }
      : null;
  const palette = couleurPersonnalisee
    ? [couleurPersonnalisee, ...COULEURS]
    : COULEURS;
  const boutonDesactive =
    !edition.formulaireComplet || edition.modifierMutation.isPending;

  return (
    <SafeAreaView style={styles.conteneur} edges={["top", "bottom"]}>
      <ScrollView
        style={styles.defilement}
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
      >
        <PhotoEditionSection
          photoUri={edition.photoAffichee}
          photoRemplacee={edition.photo !== null}
          onPhotoCamera={() => void edition.choisirPhoto("camera")}
          onPhotoGalerie={() => void edition.choisirPhoto("galerie")}
        />
        <DetailsVetementForm capture={edition.formulaire} palette={palette} />
        <OptionsMeteoVetement
          impermeable={edition.impermeable}
          coupeVent={edition.coupeVent}
          onChangeImpermeable={edition.setImpermeable}
          onChangeCoupeVent={edition.setCoupeVent}
        />
      </ScrollView>

      <View style={styles.pied}>
        <Pressable
          accessibilityRole="button"
          disabled={boutonDesactive}
          onPress={() => edition.modifierMutation.mutate()}
          style={({ pressed }) => [
            styles.boutonValider,
            boutonDesactive && styles.boutonValiderDesactive,
            pressed && !boutonDesactive && styles.presse,
          ]}
        >
          {edition.modifierMutation.isPending ? (
            <ActivityIndicator color={couleurs.boutonTexte} />
          ) : (
            <Text
              style={[
                styles.boutonValiderTexte,
                boutonDesactive && styles.boutonValiderTexteDesactive,
              ]}
            >
              Enregistrer les modifications
            </Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
