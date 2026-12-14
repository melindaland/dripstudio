/** Racine de l'application : polices, theme, cache reseau et authentification */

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
import { StatusBar } from "expo-status-bar";
import { useEffect, type ReactNode } from "react";

import { EcranDemarrage } from "@/components/EcranDemarrage";
import {
  PreferenceThemeProvider,
  usePreferenceTheme,
} from "@/theme/PreferenceTheme";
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
 * Habille la navigation et la barre d'etat selon la preference choisie
 */
function CoucheApparence({ children }: { children: ReactNode }) {
  const { sombreActif } = usePreferenceTheme();

  return (
    <ThemeProvider value={sombreActif ? DarkTheme : DefaultTheme}>
      <StatusBar style={sombreActif ? "light" : "dark"} />
      {children}
    </ThemeProvider>
  );
}

/**
 * Garde d'accès : redirige vers la connexion si la personne nest pas connecte
 */
function NavigationProtegee() {
  const { utilisateur, verificationEnCours } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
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
      <Stack.Screen name="look-du-jour" />
      <Stack.Screen name="tenue/[id]" />
      <Stack.Screen name="vetement/[id]" />
      <Stack.Screen name="generation/[vetementId]" />
      <Stack.Screen name="modifier-vetement/[id]" />
    </Stack>
  );
}

export default function RootLayout() {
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
      <PreferenceThemeProvider>
        <AuthProvider>
          <CoucheApparence>
            <EcranDemarrage />
            <NavigationProtegee />
          </CoucheApparence>
        </AuthProvider>
      </PreferenceThemeProvider>
    </QueryClientProvider>
  );
}
