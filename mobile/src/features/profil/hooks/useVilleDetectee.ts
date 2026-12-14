/** Deduit la ville a partir de la position, pour preremplir le profil */

import { useQuery } from "@tanstack/react-query";
import * as Location from "expo-location";

type VilleDetectee = {
  nom: string;
  depuisSecours: boolean;
};

export function useVilleDetectee(villeDeSecours: string | null | undefined, profilCharge: boolean) {
  return useQuery({
    queryKey: ["ville-detectee", villeDeSecours],
    enabled: profilCharge,
    staleTime: 60_000,
    queryFn: async (): Promise<VilleDetectee | null> => {
      try {
        const permission = await Location.getForegroundPermissionsAsync();
        if (permission.granted) {
          const position = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          const lieux = await Location.reverseGeocodeAsync(position.coords);
          const lieu = lieux[0];
          const nom = lieu?.city || lieu?.subregion || lieu?.region;
          if (nom) return { nom, depuisSecours: false };
        }
      } catch {
        // En cas d’indisponibilité du GPS, on affiche la ville de secours du profil.
      }

      return villeDeSecours
        ? { nom: villeDeSecours, depuisSecours: true }
        : null;
    },
  });
}
