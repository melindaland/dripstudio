import { Check } from "iconoir-react-native";
import { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/theme/useTheme";

/** Delai entre deux etapes cochees */
export const PAS_ETAPE = 600;

/** Duree minimale d'affichage */
export const DUREE_MINIMALE = 1800;

type Props = {
  ville?: string | null;
  temperature?: number | null;
  description?: string | null;
  nombrePieces?: number | null;
};

export function ProgressionGeneration({
  ville,
  temperature,
  description,
  nombrePieces,
}: Props) {
  const { couleurs, familles } = useTheme();
  const [etape, setEtape] = useState(0);
  const avancee = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const minuteries = [1, 2, 3].map((rang) =>
      setTimeout(() => setEtape(rang), PAS_ETAPE * rang),
    );

    return () => minuteries.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    Animated.timing(avancee, {
      toValue: etape / 3,
      duration: 420,
      useNativeDriver: false,
    }).start();
  }, [etape, avancee]);

  const largeur = avancee.interpolate({
    inputRange: [0, 1],
    outputRange: ["4%", "100%"],
  });

  const lignes = [
    ville && temperature !== null && temperature !== undefined
      ? `Météo relevée à ${ville} — ${Math.round(temperature)}°, ${description ?? ""}`.trim()
      : "Météo relevée",
    nombrePieces
      ? `${nombrePieces} pièces compatibles trouvées`
      : "Pièces compatibles trouvées",
    "Priorité aux pièces peu portées…",
  ];

  return (
    <View style={styles.bloc}>
      <Text
        style={[
          styles.titre,
          { color: couleurs.texte, fontFamily: familles.titre },
        ]}
      >
        Je compose votre tenue…
      </Text>

      <View style={[styles.piste, { backgroundColor: couleurs.bordure }]}>
        <Animated.View
          style={[
            styles.avancee,
            { width: largeur, backgroundColor: couleurs.boutonFond },
          ]}
        />
      </View>

      <View style={styles.etapes}>
        {lignes.map((ligne, rang) => {
          const faite = etape > rang;

          return (
            <View key={ligne} style={styles.ligne}>
              <View
                style={[
                  styles.pastille,
                  faite
                    ? { backgroundColor: couleurs.lime }
                    : { borderWidth: 1.5, borderColor: couleurs.bordure },
                ]}
              >
                {faite ? (
                  <Check
                    width={12}
                    height={12}
                    color={couleurs.surLime}
                    strokeWidth={3}
                  />
                ) : null}
              </View>

              <Text
                style={[
                  styles.texte,
                  {
                    color: faite ? couleurs.texte : couleurs.texteSecondaire,
                    fontFamily: familles.corps,
                  },
                ]}
              >
                {ligne}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: {
    paddingHorizontal: 20,
    paddingTop: 24,
    gap: 16,
  },
  titre: {
    fontSize: 21,
    letterSpacing: -0.3,
  },
  piste: {
    height: 5,
    borderRadius: 999,
    overflow: "hidden",
  },
  avancee: {
    height: "100%",
    borderRadius: 999,
  },
  etapes: {
    gap: 15,
    marginTop: 2,
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  pastille: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  texte: {
    flex: 1,
    fontSize: 14,
  },
});