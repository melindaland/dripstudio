/** Carte d'une tenue enregistree, en grille ou en vignette */

import { router } from "expo-router";
import { HeartSolid } from "iconoir-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { MiseAPlatTenue } from "@/components/tenue/MiseAPlatTenue";
import { useTheme } from "@/theme/useTheme";
import type { Tenue } from "@/types/tenues";

/**
 * grille : les deux colonnes de l'onglet Tenues
 * vignette : le carrousel horizontal de l'accueil
 */
export type VarianteCarteTenue = "grille" | "vignette";

type Props = {
  tenue: Tenue;
  variante?: VarianteCarteTenue;
};

/**
 * Carte d'une tenue enregistree, avec le collage de ses pieces
 */
export function CarteTenue({ tenue, variante = "grille" }: Props) {
  const { couleurs, familles } = useTheme();
  const enGrille = variante === "grille";

  const titre =
    tenue.nom ||
    tenue.pieces
      .slice(0, 2)
      .map((piece) => piece.nom)
      .join(" · ") ||
    "Look enregistré";

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/tenue/[id]",
          params: { id: String(tenue.id) },
        })
      }
      accessibilityRole="button"
      accessibilityLabel={`Voir le détail de ${titre}`}
      style={({ pressed }) => [
        enGrille ? styles.carteGrille : styles.carteVignette,
        enGrille && { backgroundColor: couleurs.surface },
        pressed && styles.pressee,
      ]}
    >
      <View
        style={[
          enGrille ? styles.photoGrille : styles.photoVignette,
          { backgroundColor: couleurs.sauge },
        ]}
      >
        {}
        <MiseAPlatTenue pieces={tenue.pieces} hauteur="100%" />

        {}
        {enGrille && tenue.est_favori ? (
          <HeartSolid
            width={18}
            height={18}
            color={couleurs.lime}
            strokeWidth={1.8}
            style={styles.coeur}
          />
        ) : null}
      </View>

      <Text
        numberOfLines={1}
        style={{ color: couleurs.texte, fontFamily: familles.corpsGras }}
      >
        {titre}
      </Text>

      <View style={styles.ligneInfos}>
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
        </Text>

        {!enGrille && tenue.est_favori ? (
          <HeartSolid
            width={13}
            height={13}
            color={couleurs.lien}
            strokeWidth={1.7}
          />
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  carteGrille: { flex: 1, borderRadius: 18, padding: 9, gap: 6 },
  carteVignette: { width: 140, gap: 6 },
  photoGrille: {
    aspectRatio: 0.82,
    borderRadius: 14,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  photoVignette: {
    width: 140,
    height: 130,
    borderRadius: 18,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  coeur: { position: "absolute", top: 8, right: 10 },
  ligneInfos: { flexDirection: "row", alignItems: "center", gap: 4 },
  pressee: { opacity: 0.78 },
});
