import { useMemo } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

import { MOTIFS } from "@/constants/motifs";
import type { FormulaireVetement } from "@/features/ajouter/types/formulaireVetement";
import { creerStylesCapture } from "@/features/ajouter/styles/capture.styles";
import { useTheme } from "@/theme/useTheme";

type Couleur = { nom: string; hex: string };
type Props = {
  capture: FormulaireVetement;
  palette: Couleur[];
};

export function DetailsVetementForm({ capture, palette }: Props) {
  const { couleurs, familles } = useTheme();
  const styles = useMemo(
    () => creerStylesCapture(couleurs, familles),
    [couleurs, familles],
  );

  return (
    <>
      <Text style={styles.label}>Catégorie</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pastilles}
      >
        {capture.categories?.map((categorie) => {
          const choisie = categorie.id === capture.categorieId;
          return (
            <Pressable
              key={categorie.id}
              accessibilityRole="button"
              accessibilityState={{ selected: choisie }}
              onPress={() => capture.choisirCategorie(categorie)}
              style={[
                styles.pastille,
                choisie && styles.pastilleActive,
              ]}
            >
              <Text
                style={[
                  styles.pastilleTexte,
                  choisie && styles.pastilleTexteActive,
                ]}
              >
                {categorie.nom}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={styles.label}>Nom de la pièce</Text>
      <TextInput
        style={styles.champ}
        value={capture.nom}
        onChangeText={capture.setNom}
        placeholder="Chemise en lin beige"
        placeholderTextColor={couleurs.texteSecondaire}
        maxLength={100}
      />

      <Text style={styles.label}>Motif</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pastilles}
      >
        {MOTIFS.map((motif) => {
          const choisi = motif === capture.motif;
          return (
            <Pressable
              key={motif}
              accessibilityRole="button"
              accessibilityState={{ selected: choisi }}
              onPress={() => capture.setMotif(choisi ? "" : motif)}
              style={[styles.pastille, choisi && styles.pastilleActive]}
            >
              <Text
                style={[
                  styles.pastilleTexte,
                  choisi && styles.pastilleTexteActive,
                ]}
              >
                {motif}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={styles.label}>Couleur principale</Text>
      <View style={styles.couleurs}>
        {palette.map((couleur) => {
          const choisie = couleur.hex === capture.couleurHex;
          return (
            <Pressable
              key={couleur.hex}
              accessibilityRole="button"
              accessibilityLabel={`Couleur ${couleur.nom}`}
              accessibilityState={{ selected: choisie }}
              onPress={() => capture.setCouleurHex(couleur.hex)}
              style={styles.couleurItem}
            >
              <View
                style={[
                  styles.couleurRond,
                  { backgroundColor: couleur.hex },
                  choisie && styles.couleurRondActif,
                ]}
              />
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.label}>Plage de température</Text>
      <View style={styles.ligneTemp}>
        <View style={styles.champTempZone}>
          <Text style={styles.miniLabel}>Minimum · °C</Text>
          <TextInput
            style={styles.champ}
            value={capture.tempMin}
            onChangeText={capture.setTempMin}
            keyboardType="numbers-and-punctuation"
            placeholder="-5"
            placeholderTextColor={couleurs.texteSecondaire}
          />
        </View>
        <View style={styles.champTempZone}>
          <Text style={styles.miniLabel}>Maximum · °C</Text>
          <TextInput
            style={styles.champ}
            value={capture.tempMax}
            onChangeText={capture.setTempMax}
            keyboardType="numbers-and-punctuation"
            placeholder="20"
            placeholderTextColor={couleurs.texteSecondaire}
          />
        </View>
      </View>

      {capture.photoUri && capture.viderFormulaire ? (
        <Pressable onPress={capture.viderFormulaire} style={styles.lienZone}>
          <Text style={styles.lien}>Tout recommencer</Text>
        </Pressable>
      ) : null}
    </>
  );
}
