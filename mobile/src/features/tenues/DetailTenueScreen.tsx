import { isAxiosError } from "axios";
import { useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ApercuTenue } from "@/features/tenues/components/ApercuTenue";
import { EnteteDetailTenue } from "@/features/tenues/components/EnteteDetailTenue";
import { EtatDetailTenue } from "@/features/tenues/components/EtatDetailTenue";
import { useDetailTenue } from "@/features/tenues/hooks/useDetailTenue";
import { useTheme } from "@/theme/useTheme";
import { styles } from "./styles/detail-tenue.styles";

export default function DetailTenueScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { couleurs, familles } = useTheme();
  const { tenueQuery, favoriMutation, porterMutation } = useDetailTenue(id);

  if (tenueQuery.isLoading) {
    return <EtatDetailTenue mode="chargement" />;
  }

  if (tenueQuery.isError) {
    const statut = isAxiosError(tenueQuery.error)
      ? tenueQuery.error.response?.status
      : undefined;
    return statut === 404 ? (
      <EtatDetailTenue mode="introuvable" />
    ) : (
      <EtatDetailTenue
        mode="erreur"
        onReessayer={() => void tenueQuery.refetch()}
      />
    );
  }

  if (!tenueQuery.data) {
    return <EtatDetailTenue mode="introuvable" />;
  }

  const tenue = tenueQuery.data;

  return (
    <SafeAreaView
      style={[styles.ecran, { backgroundColor: couleurs.fond }]}
      edges={["top"]}
    >
      <EnteteDetailTenue
        titre={tenue.nom || "Tenue enregistrée"}
        estFavori={tenue.est_favori}
        onBasculerFavori={() => favoriMutation.mutate(tenue)}
      />

      <ScrollView contentContainerStyle={styles.contenu}>
        <ApercuTenue tenue={tenue} />
        <Pressable
          onPress={() => porterMutation.mutate()}
          disabled={porterMutation.isPending}
          style={[styles.bouton, { backgroundColor: couleurs.texte }]}
        >
          <Text
            style={{ color: couleurs.fond, fontFamily: familles.corpsGras }}
          >
            {porterMutation.isPending
              ? "Enregistrement…"
              : "La porter aujourd’hui"}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
