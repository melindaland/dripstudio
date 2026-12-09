import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';

SplashScreen.preventAutoHideAsync();

/**
 * S'il était créé à l'intérieur, React le recréerait à chaque rendu :
 * le cache serait vidé en permanence et chaque écran rappellerait l'API
 * sans arrêt. C'est l'erreur la plus fréquente avec TanStack Query.
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Réessaie 2 fois avant d'abandonner — utile en mobile,
      // où une coupure réseau d'une seconde est courante.
      retry: 2,

      // Garde les données "fraîches" 5 minutes : pas de rappel
      // inutile à l'API si on revient sur un écran déjà chargé.
      staleTime: 1000 * 60 * 5,
    },
  },
});

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <AnimatedSplashOverlay />
        <AppTabs />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
