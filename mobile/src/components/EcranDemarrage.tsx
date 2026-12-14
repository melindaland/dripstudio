/** Ecran affiche pendant le chargement des polices et la relecture du jeton */

import * as SplashScreen from "expo-splash-screen";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { Easing, Keyframe } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { useTheme } from "@/theme/useTheme";

const DUREE = 600;

/**
 * Logo de l'application sur fond uni
 */
export function EcranDemarrage() {
  const { couleurs, familles } = useTheme();
  const [anime, setAnime] = useState(false);
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  const disparition = new Keyframe({
    0: { opacity: 1 },
    20: { opacity: 1 },
    70: { opacity: 0, easing: Easing.elastic(0.7) },
    100: { opacity: 0, easing: Easing.elastic(0.7) },
  });

  /**
   * Logotype de l'application avec la police et la couleur
   */
  const logotype = (
    <Text style={styles.logotype}>
      <Text style={{ fontFamily: familles.logo, color: couleurs.oliveMarque }}>
        Drip
      </Text>
      <Text style={{ fontFamily: familles.titre, color: couleurs.oliveMarque }}>
        Studio
      </Text>
    </Text>
  );

  // masquer l'écran natif, puis on lance l'animation
  if (!anime) {
    return (
      <View
        onLayout={() => {
          SplashScreen.hideAsync().finally(() => setAnime(true));
        }}
        style={[styles.couche, { backgroundColor: couleurs.fond }]}
      >
        {logotype}
      </View>
    );
  }

  // Second rendu : le logotype s'efface, puis la couche se démonte
  return (
    <Animated.View
      entering={disparition.duration(DUREE).withCallback((termine) => {
        "worklet";
        if (termine) {
          scheduleOnRN(setVisible, false);
        }
      })}
      style={[styles.couche, { backgroundColor: couleurs.fond }]}
    >
      {logotype}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  couche: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  },
  logotype: {
    fontSize: 34,
    letterSpacing: -0.5,
  },
});
