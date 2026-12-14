/** Message d'erreur en encart, pour une section qui n'a pas pu se charger */

import { WarningCircle } from "iconoir-react-native";
import { Pressable, Text, View } from "react-native";

import { useTheme } from "@/theme/useTheme";
import { creerStylesErreurs } from "./erreurs.styles";

type Props = {
  titre: string;
  message: string;
  onReessayer?: () => void;
};

export function MessageErreurCompacte({ titre, message, onReessayer }: Props) {
  const { couleurs, familles } = useTheme();
  const styles = creerStylesErreurs(couleurs, familles);

  return (
    <View
      style={[
        styles.compacte,
        { backgroundColor: couleurs.surface2, borderColor: couleurs.bordure },
      ]}
    >
      <WarningCircle width={20} height={20} color={couleurs.lien} strokeWidth={1.8} />
      <View style={styles.contenuCompacte}>
        <Text style={styles.titreCompacte}>{titre}</Text>
        <Text style={styles.texteCompacte}>{message}</Text>
        {onReessayer ? (
          <Pressable
            onPress={onReessayer}
            accessibilityRole="button"
            style={styles.boutonReessayerCompact}
          >
            <Text style={styles.texteReessayerCompact}>Réessayer</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
