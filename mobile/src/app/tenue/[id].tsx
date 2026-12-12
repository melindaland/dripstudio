import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { api } from "@/services/api";
import { useTheme } from "@/theme/useTheme";

type Piece = {
  id: number;
  nom: string;
  photo_url: string | null;
  categorie?: { nom: string } | null;
};

type Tenue = {
  id: number;
  nom: string | null;
  est_favori: boolean;
  contexte: {
    temperature: number | null;
    description: string | null;
  };
  pieces: Piece[];
};

export default function DetailTenue() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { couleurs, familles } = useTheme();
  const queryClient = useQueryClient();

  const tenueQuery = useQuery({
    queryKey: ["tenue", id],
    queryFn: async () => (await api.get(`/tenues/${id}`)).data.data as Tenue,
    enabled: Boolean(id),
  });

  const favoriMutation = useMutation({
    mutationFn: async (tenue: Tenue) =>
      (
        await api.patch(`/tenues/${tenue.id}/favori`, {
          est_favori: !tenue.est_favori,
        })
      ).data.data as Tenue,
    onSuccess: (tenue) => {
      queryClient.setQueryData(["tenue", id], tenue);
      queryClient.invalidateQueries({ queryKey: ["tenues"] });
    },
    onError: () =>
      Alert.alert("Mise à jour impossible", "Réessayez dans un instant."),
  });

  const porterMutation = useMutation({
    mutationFn: async () => api.post(`/tenues/${id}/porter`, {}),
    onSuccess: (reponse) => {
      queryClient.invalidateQueries({ queryKey: ["vetements"] });
      const nouveau = reponse.data.data.nouveau_port;
      Alert.alert(
        nouveau ? "Tenue enregistrée comme portée" : "Déjà notée aujourd’hui",
        nouveau
          ? "Le dressing a été mis à jour."
          : "Cette tenue était déjà marquée comme portée aujourd’hui.",
      );
    },
    onError: () =>
      Alert.alert("Action impossible", "Réessayez dans un instant."),
  });

  if (tenueQuery.isLoading) {
    return (
      <SafeAreaView style={[styles.centre, { backgroundColor: couleurs.fond }]}>
        <ActivityIndicator color={couleurs.lien} />
      </SafeAreaView>
    );
  }

  if (tenueQuery.isError || !tenueQuery.data) {
    return (
      <SafeAreaView style={[styles.centre, { backgroundColor: couleurs.fond }]}>
        <Text style={{ color: couleurs.texte, fontFamily: familles.corps }}>
          Cette tenue est introuvable.
        </Text>
        <Pressable onPress={() => router.back()}>
          <Text
            style={{ color: couleurs.lien, fontFamily: familles.corpsGras }}
          >
            Retour
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const tenue = tenueQuery.data;

  return (
    <SafeAreaView
      style={[styles.ecran, { backgroundColor: couleurs.fond }]}
      edges={["top"]}
    >
      <View style={styles.entete}>
        <Pressable onPress={() => router.back()} accessibilityLabel="Retour">
          <Text style={{ color: couleurs.texte, fontSize: 28 }}>‹</Text>
        </Pressable>
        <Text
          style={{
            color: couleurs.texte,
            fontFamily: familles.titre,
            fontSize: 20,
          }}
        >
          {tenue.nom || "Tenue enregistrée"}
        </Text>
        <Pressable
          onPress={() => favoriMutation.mutate(tenue)}
          accessibilityLabel={
            tenue.est_favori ? "Retirer des favoris" : "Ajouter aux favoris"
          }
        >
          <Text style={{ color: couleurs.lime, fontSize: 24 }}>
            {tenue.est_favori ? "♥" : "♡"}
          </Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.contenu}>
        <View style={[styles.apercu, { backgroundColor: couleurs.sauge }]}>
          <View style={styles.pastilles}>
            {tenue.contexte.description && (
              <Text
                style={[
                  styles.pastille,
                  { backgroundColor: couleurs.surface, color: couleurs.texte },
                ]}
              >
                {tenue.contexte.description}
              </Text>
            )}
            {tenue.contexte.temperature != null && (
              <Text
                style={[
                  styles.pastille,
                  { backgroundColor: couleurs.surface, color: couleurs.texte },
                ]}
              >
                {Math.round(Number(tenue.contexte.temperature))}°
              </Text>
            )}
          </View>

          {tenue.pieces.map((piece) => (
            <View
              key={piece.id}
              style={[styles.piece, { backgroundColor: couleurs.surface2 }]}
            >
              {piece.photo_url ? (
                <Image
                  source={{ uri: piece.photo_url }}
                  contentFit="cover"
                  style={styles.photo}
                />
              ) : null}
              <Text
                style={[
                  styles.nomPiece,
                  { color: couleurs.texte, fontFamily: familles.corpsGras },
                ]}
              >
                {piece.nom}
              </Text>
              {piece.categorie?.nom && (
                <Text
                  style={{
                    color: couleurs.texteSecondaire,
                    fontFamily: familles.corps,
                  }}
                >
                  {piece.categorie.nom}
                </Text>
              )}
            </View>
          ))}
        </View>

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

const styles = StyleSheet.create({
  ecran: { flex: 1 },
  centre: { flex: 1, alignItems: "center", justifyContent: "center" },
  entete: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  contenu: { padding: 20, paddingBottom: 28, gap: 18 },
  apercu: { minHeight: 400, borderRadius: 24, padding: 16, gap: 12 },
  pastilles: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  pastille: {
    overflow: "hidden",
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
    fontSize: 12,
  },
  piece: {
    minHeight: 90,
    borderRadius: 16,
    padding: 12,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  photo: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
  nomPiece: { fontSize: 15 },
  bouton: {
    minHeight: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
});
