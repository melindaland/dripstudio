import { Tabs, router, usePathname } from 'expo-router';
import { Closet, Heart, Home, Plus, User } from 'iconoir-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/useTheme';

/**
Navgation par onglets en bas de l'écran
 */
const ONGLETS = [
  { chemin: '/', libelle: 'Accueil', Icone: Home, central: false },
  { chemin: '/dressing', libelle: 'Dressing', Icone: Closet, central: false },
  { chemin: '/ajouter', libelle: 'Ajouter', Icone: Plus, central: true },
  { chemin: '/favoris', libelle: 'Favoris', Icone: Heart, central: false },
  { chemin: '/profil', libelle: 'Profil', Icone: User, central: false },
] as const;

export default function AppTabs() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={() => <Barre />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="dressing" />
      <Tabs.Screen name="ajouter" />
      <Tabs.Screen name="favoris" />
      <Tabs.Screen name="profil" />
    </Tabs>
  );
}

function Barre() {
  const { couleurs, familles } = useTheme();
  const insets = useSafeAreaInsets();
  const cheminActuel = usePathname();

  return (
    <View
      style={[
        styles.barre,
        {
          backgroundColor: couleurs.surface,
          borderTopColor: couleurs.bordure,
          paddingBottom: Math.max(insets.bottom, 10),
        },
      ]}>
      {ONGLETS.map(({ chemin, libelle, Icone, central }) => {
        const actif = cheminActuel === chemin;

        if (central) {
          return (
            <Pressable
              key={chemin}
              onPress={() => router.navigate(chemin)}
              accessibilityRole="button"
              accessibilityLabel={libelle}
              style={({ pressed }) => [styles.cellule, pressed && styles.presse]}>
              <View style={[styles.bulle, { backgroundColor: couleurs.boutonFond }]}>
                <Icone width={26} height={26} color={couleurs.boutonIcone} strokeWidth={2} />
              </View>
            </Pressable>
          );
        }

        return (
          <Pressable
            key={chemin}
            onPress={() => router.navigate(chemin)}
            accessibilityRole="button"
            accessibilityLabel={libelle}
            style={({ pressed }) => [styles.cellule, pressed && styles.presse]}>
            <Icone
              width={24}
              height={24}
              color={actif ? couleurs.texte : couleurs.ongletInactif}
              strokeWidth={actif ? 2.2 : 1.6}
            />
            <Text
              style={[
                styles.libelle,
                {
                  fontFamily: actif ? familles.corpsGras : familles.corps,
                  color: actif ? couleurs.texte : couleurs.ongletInactif,
                },
              ]}>
              {libelle}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  barre: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
  },
  cellule: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 48,
  },
  presse: {
    opacity: 0.6,
  },
  libelle: {
    fontSize: 11,
  },
  bulle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
});