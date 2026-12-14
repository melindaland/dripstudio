/** En-tete de l'accueil : salutation et date */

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
      <View style={styles.enteteLigne}>
        <Text
          style={[
            styles.date,
            { color: couleurs.surEncreDoux, fontFamily: familles.corpsGras },
          ]}
        >
          {date}
        </Text>

        <View style={styles.actionsEntete}>
          <BasculeTheme surFondSombre />
          <Pressable
            onPress={() => router.navigate("/profil")}
            accessibilityRole="button"
            accessibilityLabel="Ouvrir le profil"
            style={[
              styles.boutonProfil,
              { backgroundColor: couleurs.surfaceSurEncre },
            ]}
          >
            <User
              width={21}
              height={21}
              color={couleurs.surEncre}
              strokeWidth={1.8}
            />
          </Pressable>
        </View>
      </View>

      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={[
          styles.bonjour,
          { color: couleurs.surEncre, fontFamily: familles.titre },
        ]}
      >
        Bonjour{pseudo ? ` ${pseudo}` : ""}
      </Text>
    </View>
  );
}
