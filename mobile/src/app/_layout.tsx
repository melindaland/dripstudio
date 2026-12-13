import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import { Syne_700Bold, Syne_800ExtraBold } from "@expo-google-fonts/syne";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import {
  DarkTheme,
  DefaultTheme,
  Stack,
  ThemeProvider,
  useRouter,
  useSegments,
} from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useColorScheme } from "react-native";

import { EcranDemarrage } from "@/components/EcranDemarrage";
import { AuthProvider, useAuth } from "../features/auth/AuthProvider";

SplashScreen.preventAutoHideAsync();

/**
 * Le queryClient est partagé par toute l'application
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Réessaie 2 fois avant d'abandonner, s'il y a une coupure réseau
      retry: 2,

      // Garde les données en cache pendant 5 minutes
      staleTime: 1000 * 60 * 5,
    },
  },
});

/** Les seuls écrans accessibles sans être connectée */
const ECRANS_PUBLICS = ["connexion", "inscription"];

/**
 * Garde d'accès : redirige vers la connexion si la personne nest pas connecte
 */
function NavigationProtegee() {
  const { utilisateur, verificationEnCours } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Tant qu'on relit le jeton rangé, rediriger serait prématuré
    if (verificationEnCours) return;

    const surUnEcranPublic = ECRANS_PUBLICS.includes(segments[0] ?? "");

    if (!utilisateur && !surUnEcranPublic) {
      router.replace("/connexion");
    } else if (utilisateur && surUnEcranPublic) {
      router.replace("/");
    }
  }, [utilisateur, verificationEnCours, segments, router]);

  if (verificationEnCours) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="connexion" />
      <Stack.Screen name="inscription" />
      <Stack.Screen name="tenue/[id]" />
      <Stack.Screen name="vetement/[id]" />
      <Stack.Screen name="generation/[vetementId]" />
      <Stack.Screen name="modifier-vetement/[id]" />
    </Stack>
  );
}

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

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider
          value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
        >
          <EcranDemarrage />
          <NavigationProtegee />
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
