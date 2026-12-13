import { router } from "expo-router";
import { User } from "iconoir-react-native";
import { Pressable, Text, View } from "react-native";

import { BasculeTheme } from "@/components/ui/BasculeTheme";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/accueil.styles";

type Props = {
  date: string;
  pseudo: string | null | undefined;
};

export function EnteteAccueil({ date, pseudo }: Props) {
  const { couleurs, familles } = useTheme();

  return (
    <View style={styles.entete}>
      <View style={styles.enteteTexte}>
        <Text style={[styles.date, { color: couleurs.texteSecondaire }]}>
          {date}
        </Text>
        <Text
          style={[
            styles.bonjour,
            { color: couleurs.texte, fontFamily: familles.titre },
          ]}
        >
          Bonjour{pseudo ? ` ${pseudo}` : ""}
        </Text>
      </View>

      <View style={styles.actionsEntete}>
        <BasculeTheme />
        <Pressable
          onPress={() => router.navigate("/profil")}
          accessibilityRole="button"
          accessibilityLabel="Ouvrir le profil"
          style={[
            styles.boutonProfil,
            { backgroundColor: couleurs.surface2 },
          ]}
        >
          <User width={21} height={21} color={couleurs.texte} strokeWidth={1.8} />
        </Pressable>
      </View>
    </View>
  );
}
