import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { Syne_700Bold, Syne_800ExtraBold } from '@expo-google-fonts/syne';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/navigation/AppTabs';

SplashScreen.preventAutoHideAsync();

/**
 * S'il était créé à l'intérieur, React le recréerait à chaque rendu :
 * le cache serait vidé en permanence et chaque écran rappellerait l'API
 * sans arrêt, c'est l'erreur la plus fréquente avec TanStack Query
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Réessaie 2 fois avant d'abandonner, utile en mobile
      // où une coupure réseau d'une seconde est courante
      retry: 2,

      // Garde les données en cache pendant 5 minutes : pas de rappel
      // inutile à l'API 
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

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <AnimatedSplashOverlay />
        <AppTabs />
      </ThemeProvider>
    </QueryClientProvider>
  );
}