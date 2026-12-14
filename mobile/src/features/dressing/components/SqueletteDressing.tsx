import { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/theme/useTheme";

const FILTRES = [62, 78, 58, 88];

export function SqueletteDressing() {
  const { couleurs, familles } = useTheme();
  const pulsation = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const boucle = Animated.loop(
      Animated.sequence([
        Animated.timing(pulsation, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulsation, {
          toValue: 0.55,
          duration: 750,
          useNativeDriver: true,
        }),
      ]),
    );

    boucle.start();

    return () => boucle.stop();
  }, [pulsation]);

  const bloc = { backgroundColor: couleurs.bordure };

  return (
    <View style={styles.ecran}>
      {/* Le titre est reel : il n'a pas besoin d'etre charge */}
      <Text
        style={[
          styles.titre,
          { color: couleurs.texte, fontFamily: familles.titre },
        ]}
      >
        Dressing
      </Text>

      <Animated.View
        style={[styles.corps, { opacity: pulsation }]}
        accessibilityRole="progressbar"
        accessibilityLabel="Chargement du dressing"
      >
        <View style={[styles.sousTitre, bloc]} />

        <View style={[styles.recherche, bloc]} />

        <View style={styles.filtres}>
          {FILTRES.map((largeur, index) => (
            <View
              key={index}
              style={[styles.filtre, bloc, { width: largeur }]}
            />
          ))}
        </View>

        <View style={styles.grille}>
          {[0, 1, 2, 3].map((index) => (
            <View key={index} style={styles.carte}>
              <View style={[styles.photo, bloc]} />
              <View style={[styles.ligneNom, bloc]} />
              <View style={[styles.ligneDetail, bloc]} />
            </View>
          ))}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  titre: {
    fontSize: 28,
    letterSpacing: -0.5,
  },
  corps: {
    marginTop: 10,
  },
  sousTitre: {
    width: 136,
    height: 11,
    borderRadius: 6,
  },
  recherche: {
    height: 46,
    borderRadius: 23,
    marginTop: 20,
  },
  filtres: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
  },
  filtre: {
    height: 34,
    borderRadius: 17,
  },
  grille: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 18,
  },
  carte: {
    width: "48%",
    gap: 7,
  },
  photo: {
    width: "100%",
    aspectRatio: 0.9,
    borderRadius: 18,
  },
  ligneNom: {
    width: "72%",
    height: 11,
    borderRadius: 6,
    marginTop: 3,
  },
  ligneDetail: {
    width: "46%",
    height: 9,
    borderRadius: 5,
  },
});
