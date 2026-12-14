/** Barre d'onglets dessinee a la main, avec son arc superieur */

import { Tabs, router, usePathname } from "expo-router";
import { Closet, Home, Plus, Shirt, User } from "iconoir-react-native";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/theme/useTheme";
import { styles } from "./app-tabs.styles";

/** Sert a la fois d'arrondi et de hauteur de calque, les deux doivent rester egaux */
const RAYON = 28;

const ONGLETS = [
  { chemin: "/", libelle: "Accueil", Icone: Home, central: false },
  { chemin: "/dressing", libelle: "Dressing", Icone: Closet, central: false },
  { chemin: "/ajouter", libelle: "Ajouter", Icone: Plus, central: true },
  { chemin: "/tenues", libelle: "Tenues", Icone: Shirt, central: false },
  { chemin: "/profil", libelle: "Profil", Icone: User, central: false },
] as const;

export default function AppTabs() {
  const cheminActuel = usePathname();
  const masquerBarre = cheminActuel === "/ajouter";

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={() => (masquerBarre ? null : <Barre />)}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="dressing" />
      <Tabs.Screen name="ajouter" />
      <Tabs.Screen name="tenues" />
      <Tabs.Screen name="profil" />
    </Tabs>
  );
}

function Barre() {
  const { couleurs, familles } = useTheme();
  const insets = useSafeAreaInsets();
  const cheminActuel = usePathname();

  return (
    <View style={[styles.socle, { backgroundColor: couleurs.fond }]}>
      <View
        style={[
          styles.barre,
          {
            backgroundColor: couleurs.fond,
            borderTopLeftRadius: RAYON,
            borderTopRightRadius: RAYON,
            paddingBottom: Math.max(insets.bottom, 10),
          },
        ]}
      >
        {ONGLETS.map(({ chemin, libelle, Icone, central }) => {
          const actif = cheminActuel === chemin;

          if (central) {
            return (
              <Pressable
                key={chemin}
                onPress={() => router.navigate(chemin)}
                accessibilityRole="button"
                accessibilityLabel={libelle}
                style={({ pressed }) => [
                  styles.cellule,
                  pressed && styles.presse,
                ]}
              >
                <View
                  style={[
                    styles.bulle,
                    { backgroundColor: couleurs.boutonFond },
                  ]}
                >
                  <Icone
                    width={26}
                    height={26}
                    color={couleurs.boutonIcone}
                    strokeWidth={1.8}
                  />
                </View>
              </Pressable>
            );
          }

          /**
           * lien vaut olive en apparence claire et lime en sombre
           * Le lime seul tomberait a 1,7:1 sur un fond clair
           */
          const teinte = actif ? couleurs.lien : couleurs.ongletInactif;

          return (
            <Pressable
              key={chemin}
              onPress={() => router.navigate(chemin)}
              accessibilityRole="button"
              accessibilityState={{ selected: actif }}
              accessibilityLabel={libelle}
              style={({ pressed }) => [
                styles.cellule,
                pressed && styles.presse,
              ]}
            >
              <Icone width={24} height={24} color={teinte} strokeWidth={1.8} />
              <Text
                style={[
                  styles.libelle,
                  {
                    fontFamily: actif ? familles.corpsGras : familles.corps,
                    color: teinte,
                  },
                ]}
              >
                {libelle}
              </Text>
            </Pressable>
          );
        })}

        <View
          pointerEvents="none"
          style={[
            styles.arc,
            {
              height: RAYON,
              borderTopLeftRadius: RAYON,
              borderTopRightRadius: RAYON,
              borderColor: couleurs.bordure,
            },
          ]}
        />
      </View>
    </View>
  );
}
