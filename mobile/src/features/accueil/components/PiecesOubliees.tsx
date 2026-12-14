/** Carrousel des pieces du dressing portees il y a longtemps */

import { Image } from "expo-image";
import { router } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import type { Vetement } from "@/types/accueil";
import { MessageErreurCompacte } from "@/components/feedback/MessageErreurCompacte";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/accueil.styles";
import { sourcePhoto } from "@/services/photo";

type Props = {
  pieces: Vetement[];
  chargement: boolean;
  erreur: boolean;
  onReessayer: () => void;
};

export function PiecesOubliees({ pieces, chargement, erreur, onReessayer }: Props) {
  const { couleurs, familles } = useTheme();

  return (
    <View style={styles.section}>
      <View style={styles.titreLigne}>
        <Text
          style={[
            styles.titreSection,
            { color: couleurs.texte, fontFamily: familles.titre },
          ]}
        >
          Pièces oubliées
        </Text>
        <Pressable onPress={() => router.navigate("/dressing")}>
          <Text
            style={[
              styles.lien,
              { color: couleurs.lien, fontFamily: familles.corpsGras },
            ]}
          >
            Tout voir
          </Text>
        </Pressable>
      </View>

      {chargement ? (
        <ActivityIndicator color={couleurs.lien} />
      ) : erreur ? (
        <MessageErreurCompacte
          titre="Pièces indisponibles"
          message="Impossible de charger vos pièces oubliées."
          onReessayer={onReessayer}
        />
      ) : pieces.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.listeOubliees}>
            {pieces.map((piece) => (
              <Pressable
                key={piece.id}
                accessibilityRole="button"
                accessibilityLabel={`Voir le détail de ${piece.nom}`}
                onPress={() =>
                  router.push({
                    pathname: "/vetement/[id]",
                    params: { id: String(piece.id) },
                  })
                }
                style={({ pressed }) => [
                  styles.cartePiece,
                  pressed && { opacity: 0.78 },
                ]}
              >
                <View
                  style={[
                    styles.photoPiece,
                    { backgroundColor: couleurs.sauge },
                  ]}
                >
                  {piece.photo_url ? (
                    <Image
                      source={sourcePhoto(piece.photo_url)}
                      contentFit="cover"
                      style={styles.imagePiece}
                    />
                  ) : (
                    <Text
                      style={[
                        styles.texteApercu,
                        { color: couleurs.texteSecondaire },
                      ]}
                    >
                      Photo
                    </Text>
                  )}
                </View>

                <Text
                  numberOfLines={1}
                  style={[
                    styles.nomPiece,
                    {
                      color: couleurs.texte,
                      fontFamily: familles.corpsGras,
                    },
                  ]}
                >
                  {piece.nom}
                </Text>

                <Text
                  style={[
                    styles.badge,
                    {
                      backgroundColor: piece.usage.jamais_porte
                        ? couleurs.lime
                        : couleurs.surface,
                      color: couleurs.texte,
                    },
                  ]}
                >
                  {piece.usage.jamais_porte
                    ? "Jamais portée"
                    : `${piece.usage.nb_ports} port(s)`}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      ) : (
        <Text
          style={[
            styles.texteSecondaire,
            { color: couleurs.texteSecondaire },
          ]}
        >
          Toutes vos pièces ont été portées récemment.
        </Text>
      )}
    </View>
  );
}
