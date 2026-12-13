import { useMemo } from "react";
import { SafeAreaView, Text } from "react-native";

import { creerStylesProfil } from "@/features/profil/styles/profil.styles";
import { useTheme } from "@/theme/useTheme";

export default function ProfilScreen() {
  const { couleurs, familles } = useTheme();
  const styles = useMemo(
    () => creerStylesProfil(couleurs, familles),
    [couleurs, familles],
  );

  return (
    <SafeAreaView style={styles.ecran}>
      <Text style={styles.titre}>Profil</Text>
    </SafeAreaView>
  );
}
