/** Choix des temperatures, de l'impermeabilite et du coupe-vent */

import { Switch, Text, View } from "react-native";

import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/modifier-vetement.styles";

type Props = {
  impermeable: boolean;
  coupeVent: boolean;
  onChangeImpermeable: (valeur: boolean) => void;
  onChangeCoupeVent: (valeur: boolean) => void;
};

export function OptionsMeteoVetement({
  impermeable,
  coupeVent,
  onChangeImpermeable,
  onChangeCoupeVent,
}: Props) {
  const { couleurs, familles } = useTheme();

  return (
    <View style={styles.optionsMeteo}>
      <Text style={{ color: couleurs.texte, fontFamily: familles.corpsGras, fontSize: 14 }}>
        Protection météo
      </Text>
      <View style={[styles.optionMeteo, { backgroundColor: couleurs.surface, borderColor: couleurs.bordure }]}>
        <Text style={{ color: couleurs.texte, fontFamily: familles.corps }}>Imperméable</Text>
        <Switch
          value={impermeable}
          onValueChange={onChangeImpermeable}
          accessibilityLabel="Imperméable"
          trackColor={{ false: couleurs.bordure, true: couleurs.lime }}
          thumbColor={couleurs.surface}
        />
      </View>
      <View style={[styles.optionMeteo, { backgroundColor: couleurs.surface, borderColor: couleurs.bordure }]}>
        <Text style={{ color: couleurs.texte, fontFamily: familles.corps }}>Coupe-vent</Text>
        <Switch
          value={coupeVent}
          onValueChange={onChangeCoupeVent}
          accessibilityLabel="Coupe-vent"
          trackColor={{ false: couleurs.bordure, true: couleurs.lime }}
          thumbColor={couleurs.surface}
        />
      </View>
    </View>
  );
}
