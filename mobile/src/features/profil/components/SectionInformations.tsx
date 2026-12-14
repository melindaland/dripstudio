/** Bloc des informations du compte */

import { Text, TextInput, View } from "react-native";

import { useTheme } from "@/theme/useTheme";
import { creerStylesProfil } from "../styles/profil.styles";

type Props = {
  pseudo: string;
  ville: string;
  villeDeSecours: boolean;
  onChangePseudo: (valeur: string) => void;
};

export function SectionInformations({ pseudo, ville, villeDeSecours, onChangePseudo }: Props) {
  const { couleurs, familles } = useTheme();
  const styles = creerStylesProfil(couleurs, familles);

  return (
    <View style={styles.sectionProfil}>
      <Text style={[styles.titreSectionProfil, { fontFamily: familles.titre }]}>Mes informations</Text>
      <View style={[styles.carteInformations, { backgroundColor: couleurs.surface, borderColor: couleurs.bordure }]}>
        <View style={styles.ligneInformation}>
          <Text style={[styles.libelleInformation, { color: couleurs.texteSecondaire, fontFamily: familles.corps }]}>Pseudo</Text>
          <TextInput
            accessibilityLabel="Pseudo"
            value={pseudo}
            onChangeText={onChangePseudo}
            placeholder="Votre pseudo"
            placeholderTextColor={couleurs.ongletInactif}
            maxLength={50}
            autoCapitalize="words"
            style={[styles.saisieInformation, { color: couleurs.texte, fontFamily: familles.corpsGras }]}
          />
        </View>
        <View style={[styles.separateurInformation, { backgroundColor: couleurs.bordure }]} />
        <View style={styles.ligneInformation}>
          <Text style={[styles.libelleInformation, { color: couleurs.texteSecondaire, fontFamily: familles.corps }]}>Ville</Text>
          <View style={styles.valeurVilleZone}>
            <Text
              numberOfLines={1}
              accessibilityLabel={villeDeSecours ? "Ville de secours" : "Ville détectée par GPS"}
              style={[styles.valeurVille, { color: couleurs.texte, fontFamily: familles.corpsGras }]}
            >
              {ville}
            </Text>
            <Text style={[styles.sourceVille, { color: couleurs.texteSecondaire, fontFamily: familles.corps }]}>
              {villeDeSecours ? "Ville de secours" : "Localisation automatique"}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
