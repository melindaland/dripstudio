import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { router } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import { api } from "@/services/api";
import { useTheme } from "@/theme/useTheme";

type Tenue = {
  id: number;
  nom: string | null;
  est_favori: boolean;
  contexte: {
    temperature: number | null;
    description: string | null;
  };
  pieces: {
    id: number;
    nom: string;
    photo_url: string | null;
  }[];
};

export default function LooksEnregistres() {
  const { couleurs, familles } = useTheme();

  const tenuesQuery = useQuery({
    queryKey: ["tenues", "accueil"],
    queryFn: async () => (await api.get("/tenues")).data.data as Tenue[],
  });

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
            {tenues.slice(0, 3).map((tenue) => {
              const titre =
                tenue.nom ||
                tenue.pieces
                  .slice(0, 2)
                  .map((piece) => piece.nom)
                  .join(" · ") ||
                "Look enregistré";

              return (
                <Pressable
                  key={tenue.id}
                  onPress={() =>
                    router.push({
                      pathname: "/tenue/[id]",
                      params: { id: String(tenue.id) },
                    })
                  }
                  style={styles.carte}
                >
                  <View
                    style={[
                      styles.photoZone,
                      { backgroundColor: couleurs.sauge },
                    ]}
                  >
                    {tenue.pieces[0]?.photo_url ? (
                      <Image
                        source={{ uri: tenue.pieces[0].photo_url }}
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
                    {tenue.pieces.length} pièces
                    {tenue.contexte.temperature != null
                      ? ` · ${Math.round(Number(tenue.contexte.temperature))}°`
                      : ""}
                    {tenue.est_favori ? " · ♥" : ""}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

import { styles } from "../styles/looks-enregistres.styles";
