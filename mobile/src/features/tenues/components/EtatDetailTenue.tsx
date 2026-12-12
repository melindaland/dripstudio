import { router } from "expo-router";
import { ActivityIndicator, Pressable, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/detail-tenue.styles";

type Props = { mode: "chargement" | "introuvable" };

export function EtatDetailTenue({ mode }: Props) {
  const { couleurs, familles } = useTheme();

  return (
    <SafeAreaView
      style={[styles.centre, { backgroundColor: couleurs.fond }]}
    >
      {mode === "chargement" ? (
        <ActivityIndicator color={couleurs.lien} />
      ) : (
        <>
          <Text
            style={{ color: couleurs.texte, fontFamily: familles.corps }}
          >
            Cette tenue est introuvable.
          </Text>
          <Pressable onPress={() => router.back()}>
            <Text
              style={{
                color: couleurs.lien,
                fontFamily: familles.corpsGras,
              }}
            >
              Retour
            </Text>
          </Pressable>
        </>
      )}
    </SafeAreaView>
  );
}
