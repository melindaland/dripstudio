import { Text, TextInput, View } from "react-native";

import { useTheme } from "@/theme/useTheme";
import { creerStylesProfil } from "../styles/profil.styles";

type Props = {
  haut: string;
  bas: string;
  pointure: string;
  onChangeHaut: (valeur: string) => void;
  onChangeBas: (valeur: string) => void;
  onChangePointure: (valeur: string) => void;
};

export function SectionMensurations({
  haut,
  bas,
  pointure,
  onChangeHaut,
  onChangeBas,
  onChangePointure,
}: Props) {
  const { couleurs, familles } = useTheme();
  const styles = creerStylesProfil(couleurs, familles);

  return (
    <View style={styles.sectionProfil}>
      <Text style={[styles.titreSectionProfil, { fontFamily: familles.titre }]}>Mensurations</Text>
      <View style={styles.grilleMensurations}>
        <ChampMensuration label="Hauts" value={haut} placeholder="38 / M" onChangeText={onChangeHaut} />
        <ChampMensuration label="Bas" value={bas} placeholder="38 / M" onChangeText={onChangeBas} />
        <ChampMensuration
          label="Pointure"
          value={pointure}
          placeholder="39"
          onChangeText={onChangePointure}
          keyboardType="number-pad"
        />
      </View>
    </View>
  );
}

type ChampProps = {
  label: string;
  value: string;
  placeholder: string;
  onChangeText: (valeur: string) => void;
  keyboardType?: "default" | "number-pad";
};

function ChampMensuration({ label, value, placeholder, onChangeText, keyboardType = "default" }: ChampProps) {
  const { couleurs, familles } = useTheme();
  const styles = creerStylesProfil(couleurs, familles);

  return (
    <View style={styles.champMensuration}>
      <Text style={[styles.libelleMensuration, { color: couleurs.texteSecondaire, fontFamily: familles.corpsGras }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={couleurs.ongletInactif}
        keyboardType={keyboardType}
        maxLength={10}
        style={[styles.saisieMensuration, { color: couleurs.texte, backgroundColor: couleurs.surface, borderColor: couleurs.bordure, fontFamily: familles.corps }]}
      />
    </View>
  );
}
