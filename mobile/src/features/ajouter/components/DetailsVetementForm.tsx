import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { MOTIFS } from "@/constants/motifs";
import type { CaptureVetementController } from "@/features/ajouter/hooks/useCaptureVetement";
import { styles } from "../styles/capture.styles";

type Couleur = { nom: string; hex: string };
type Props = {
  capture: CaptureVetementController;
  palette: Couleur[];
};

export function DetailsVetementForm({ capture, palette }: Props) {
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
              onPress={() => capture.choisirCategorie(categorie)}
              style={[styles.pastille, choisie && styles.pastilleActive]}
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

      <Text style={styles.label}>Nom</Text>
      <TextInput
        style={styles.champ}
        value={capture.nom}
        onChangeText={capture.setNom}
        placeholder="T-shirt blanc Uniqlo"
        placeholderTextColor="#C0C5C1"
        maxLength={100}
      />

      <Text style={styles.label}>Motif</Text>
      <View style={styles.pastillesEnGrille}>
        {MOTIFS.map((motif) => {
          const choisi = motif === capture.motif;
          return (
            <Pressable
              key={motif}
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
      </View>

      <Text style={styles.label}>Couleur dominante</Text>
      <View style={styles.couleurs}>
        {palette.map((couleur) => {
          const choisie = couleur.hex === capture.couleurHex;
          return (
            <Pressable
              key={couleur.hex}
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
              <Text
                style={[
                  styles.couleurNom,
                  choisie && styles.couleurNomActif,
                ]}
              >
                {couleur.nom}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.label}>Plage de température (°C)</Text>
      <View style={styles.ligneTemp}>
        <View style={styles.champTempZone}>
          <Text style={styles.miniLabel}>Minimum</Text>
          <TextInput
            style={styles.champ}
            value={capture.tempMin}
            onChangeText={capture.setTempMin}
            keyboardType="numbers-and-punctuation"
            placeholder="-5"
            placeholderTextColor="#C0C5C1"
          />
        </View>
        <View style={styles.champTempZone}>
          <Text style={styles.miniLabel}>Maximum</Text>
          <TextInput
            style={styles.champ}
            value={capture.tempMax}
            onChangeText={capture.setTempMax}
            keyboardType="numbers-and-punctuation"
            placeholder="20"
            placeholderTextColor="#C0C5C1"
          />
        </View>
      </View>

      <Pressable
        style={[
          styles.boutonValider,
          (!capture.formulaireComplet || capture.envoiEnCours) &&
            styles.boutonDesactive,
        ]}
        disabled={!capture.formulaireComplet || capture.envoiEnCours}
        onPress={capture.enregistrer}
      >
        <Text style={styles.boutonPrincipalTexte}>
          {capture.envoiEnCours
            ? "Envoi en cours…"
            : "Enregistrer le vêtement"}
        </Text>
      </Pressable>

      {capture.photoUri && (
        <Pressable
          onPress={capture.viderFormulaire}
          style={styles.lienZone}
        >
          <Text style={styles.lien}>Tout recommencer</Text>
        </Pressable>
      )}
    </>
  );
}
