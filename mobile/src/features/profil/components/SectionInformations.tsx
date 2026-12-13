import { Text, TextInput, View } from "react-native";

import { useTheme } from "@/theme/useTheme";
import { creerStylesProfil } from "../styles/profil.styles";

type Props = {
  pseudo: string;
  ville: string;
  onChangePseudo: (valeur: string) => void;
  onChangeVille: (valeur: string) => void;
};

export function SectionInformations({ pseudo, ville, onChangePseudo, onChangeVille }: Props) {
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
          <TextInput
            accessibilityLabel="Ville par défaut"
            value={ville}
            onChangeText={onChangeVille}
            placeholder="Ville par défaut"
            placeholderTextColor={couleurs.ongletInactif}
            maxLength={100}
            autoCapitalize="words"
            style={[styles.saisieInformation, { color: couleurs.texte, fontFamily: familles.corpsGras }]}
          />
        </View>
      </View>
    </View>
  );
}
