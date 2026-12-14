import { Image } from "expo-image";
import { Text, View } from "react-native";

import type { Tenue } from "@/types/tenues";
import { useTheme } from "@/theme/useTheme";
import { useCompact } from "@/theme/useCompact";
import { styles } from "../styles/detail-tenue.styles";
import { sourcePhoto } from "@/services/photo";

type Props = { tenue: Tenue };

export function ApercuTenue({ tenue }: Props) {
  const { couleurs, familles } = useTheme();
  const compact = useCompact();

  return (
    <View style={[styles.apercu, { backgroundColor: couleurs.sauge }, compact && { minHeight: 300 }]}>
      <View style={styles.pastilles}>
        {tenue.contexte.description && (
          <Text
            style={[
              styles.pastille,
              {
                backgroundColor: couleurs.surface,
                color: couleurs.texte,
              },
            ]}
          >
            {tenue.contexte.description}
          </Text>
        )}
        {tenue.contexte.temperature != null && (
          <Text
            style={[
              styles.pastille,
              {
                backgroundColor: couleurs.surface,
                color: couleurs.texte,
              },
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
              source={sourcePhoto(piece.photo_url)}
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
  );
}
