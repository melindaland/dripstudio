import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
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

export default function TenuesScreen() {
  const { couleurs, familles } = useTheme();
  const [favorisSeulement, setFavorisSeulement] = useState(false);

  const tenuesQuery = useQuery({
    queryKey: ["tenues", favorisSeulement],
    queryFn: async () => {
      const reponse = await api.get("/tenues", {
        params: favorisSeulement ? { favoris: 1 } : {},
      });
      return reponse.data.data as Tenue[];
    },
  });

  if (tenuesQuery.isLoading) {
    return (
      <SafeAreaView style={[styles.centre, { backgroundColor: couleurs.fond }]}>
        <ActivityIndicator color={couleurs.lien} />
        <Text
          style={{
            color: couleurs.texteSecondaire,
            fontFamily: familles.corps,
          }}
        >
          Chargement des tenues…
        </Text>
      </SafeAreaView>
    );
  }

  if (tenuesQuery.isError) {
    return (
      <SafeAreaView style={[styles.centre, { backgroundColor: couleurs.fond }]}>
        <Text
          style={{
            color: couleurs.texte,
            fontFamily: familles.titre,
            fontSize: 22,
          }}
        >
          Tenues indisponibles
        </Text>
        <Pressable onPress={() => tenuesQuery.refetch()}>
          <Text
            style={{ color: couleurs.lien, fontFamily: familles.corpsGras }}
          >
            Réessayer
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const tenues = tenuesQuery.data ?? [];

  return (
    <SafeAreaView
      style={[styles.ecran, { backgroundColor: couleurs.fond }]}
      edges={["top"]}
    >
      <FlatList
        data={tenues}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.ligne}
        contentContainerStyle={styles.contenu}
        ListHeaderComponent={
          <View style={styles.entete}>
            <Text
              style={{
                color: couleurs.texte,
                fontFamily: familles.titre,
                fontSize: 28,
              }}
            >
              Tenues
            </Text>
            <Text
              style={{
                color: couleurs.texteSecondaire,
                fontFamily: familles.corps,
                fontSize: 13,
              }}
            >
              {tenues.length} tenue(s)
            </Text>

            <View style={styles.filtres}>
              {[false, true].map((favoris) => {
                const actif = favorisSeulement === favoris;
                return (
                  <Pressable
                    key={String(favoris)}
                    onPress={() => setFavorisSeulement(favoris)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: actif }}
                    style={[
                      styles.filtre,
                      {
                        backgroundColor: actif
                          ? couleurs.texte
                          : couleurs.surface,
                        borderColor: couleurs.bordure,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: actif ? couleurs.fond : couleurs.texteSecondaire,
                        fontFamily: actif ? familles.corpsGras : familles.corps,
                      }}
                    >
                      {favoris ? "Favoris" : "Toutes"}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.vide}>
            <Text
              style={{
                color: couleurs.texte,
                fontFamily: familles.titre,
                fontSize: 20,
                textAlign: "center",
              }}
            >
              {favorisSeulement
                ? "Aucune tenue favorite"
                : "Aucune tenue enregistrée"}
            </Text>
            <Text
              style={{
                color: couleurs.texteSecondaire,
                fontFamily: familles.corps,
                textAlign: "center",
              }}
            >
              {favorisSeulement
                ? "Ajoutez une tenue à vos favoris depuis son détail."
                : "Générez un look et enregistrez-le pour le retrouver ici."}
            </Text>
            {!favorisSeulement && (
              <Pressable
                onPress={() => router.navigate("/")}
                style={[styles.bouton, { backgroundColor: couleurs.texte }]}
              >
                <Text
                  style={{
                    color: couleurs.fond,
                    fontFamily: familles.corpsGras,
                  }}
                >
                  Aller à l’accueil
                </Text>
              </Pressable>
            )}
          </View>
        }
        renderItem={({ item }) => {
          const titre =
            item.nom ||
            item.pieces
              .slice(0, 2)
              .map((piece) => piece.nom)
              .join(" · ") ||
            "Look enregistré";

          return (
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/tenue/[id]",
                  params: { id: String(item.id) },
                })
              }
              style={[styles.carte, { backgroundColor: couleurs.surface }]}
            >
              <View
                style={[styles.photoZone, { backgroundColor: couleurs.sauge }]}
              >
                {item.pieces[0]?.photo_url ? (
                  <Image
                    source={{ uri: item.pieces[0].photo_url }}
                    contentFit="cover"
                    style={styles.photo}
                  />
                ) : (
                  <Text
                    style={{
                      color: couleurs.texteSecondaire,
                      fontFamily: familles.corps,
                    }}
                  >
                    Aperçu
                  </Text>
                )}
                {item.est_favori && (
                  <Text style={[styles.coeur, { color: couleurs.lime }]}>
                    ♥
                  </Text>
                )}
              </View>
              <Text
                numberOfLines={1}
                style={{
                  color: couleurs.texte,
                  fontFamily: familles.corpsGras,
                }}
              >
                {titre}
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  color: couleurs.texteSecondaire,
                  fontFamily: familles.corps,
                  fontSize: 12,
                }}
              >
                {item.pieces.length} pièces
                {item.contexte.temperature != null
                  ? ` · ${Math.round(Number(item.contexte.temperature))}°`
                  : ""}
              </Text>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1 },
  centre: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  contenu: { padding: 20, paddingBottom: 28, gap: 14 },
  entete: { gap: 6, marginBottom: 12 },
  filtres: { flexDirection: "row", gap: 8, marginTop: 12 },
  filtre: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  ligne: { gap: 12, marginBottom: 14 },
  carte: { flex: 1, borderRadius: 18, padding: 9, gap: 6 },
  photoZone: {
    aspectRatio: 0.82,
    borderRadius: 14,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  photo: { width: "100%", height: "100%" },
  coeur: { position: "absolute", top: 8, right: 10, fontSize: 22 },
  vide: {
    alignItems: "center",
    paddingHorizontal: 22,
    paddingTop: 70,
    gap: 12,
  },
  bouton: {
    minHeight: 46,
    borderRadius: 23,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});
