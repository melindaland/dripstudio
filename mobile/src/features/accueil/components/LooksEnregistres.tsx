import { router } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import { CarteLookEnregistre } from "@/features/accueil/components/CarteLookEnregistre";
import { useLooksEnregistres } from "@/features/accueil/hooks/useLooksEnregistres";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/looks-enregistres.styles";

export default function LooksEnregistres() {
  const { couleurs, familles } = useTheme();
  const tenuesQuery = useLooksEnregistres();
  const tenues = tenuesQuery.data ?? [];

  return (
    <View style={styles.section}>
      <View style={styles.entete}>
        <Text
          style={{
            color: couleurs.texte,
            fontFamily: familles.titre,
            fontSize: 21,
          }}
        >
          Looks enregistrés
        </Text>
        <Pressable onPress={() => router.navigate("/tenues")}>
          <Text
            style={{ color: couleurs.lien, fontFamily: familles.corpsGras }}
          >
            Tout voir
          </Text>
        </Pressable>
      </View>

      {tenuesQuery.isLoading ? (
        <ActivityIndicator color={couleurs.lien} />
      ) : tenuesQuery.isError ? (
        <Text
          style={{
            color: couleurs.texteSecondaire,
            fontFamily: familles.corps,
          }}
        >
          Impossible de charger les looks enregistrés.
        </Text>
      ) : tenues.length === 0 ? (
        <Text
          style={{
            color: couleurs.texteSecondaire,
            fontFamily: familles.corps,
          }}
        >
          Vos looks enregistrés apparaîtront ici.
        </Text>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.liste}>
            {tenues.slice(0, 3).map((tenue) => (
              <CarteLookEnregistre key={tenue.id} tenue={tenue} />
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
