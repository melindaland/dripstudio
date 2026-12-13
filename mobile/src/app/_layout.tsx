import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import { Syne_700Bold, Syne_800ExtraBold } from "@expo-google-fonts/syne";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useColorScheme } from "react-native";

import { EcranDemarrage } from "@/components/EcranDemarrage";

SplashScreen.preventAutoHideAsync();

/**
 * Le queryclient est partagé par toute l'application
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Réessaie 2 fois avant d'abandonnersi y a une coupure réseau
      retry: 2,

      // Garde les données en cache pendant 5 minutes
      staleTime: 1000 * 60 * 5,
    },
  },
});

export default function RootLayout() {
  const colorScheme = useColorScheme();

  /**
   * Les clés deviennent les noms utilisables dans fontFamily
   */
  const [policesPretes, erreurPolices] = useFonts({
    Syne_700Bold,
    Syne_800ExtraBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  /**
   * Tant que les polices chargent, on ne rend rien
   */
  if (!policesPretes && !erreurPolices) {
    return null;
  }

  /**
   * Le Stack est la racine de la navigation
   *
   * (tabs) regroupe les cinq onglets et garde la barre visible
   */
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <EcranDemarrage />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="tenue/[id]" />
          <Stack.Screen name="vetement/[id]" />
          <Stack.Screen name="generation/[vetementId]" />
          <Stack.Screen name="modifier-vetement/[id]" />
        </Stack>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
