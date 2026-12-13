import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as Location from "expo-location";
import { Alert } from "react-native";

import { api } from "@/services/api";
import type { Meteo, Proposition, Vetement } from "@/types/accueil";
import type { Profil } from "@/types/profil";

function messageErreur(erreur: unknown, secours: string): string {
  const reponse = erreur as { response?: { data?: { message?: string } } };
  return reponse.response?.data?.message ?? secours;
}

export function useAccueil() {
  const queryClient = useQueryClient();

  const profilQuery = useQuery({
    queryKey: ['profil'],
    queryFn: async () => (await api.get('/profil')).data.data as Profil,
  });

  const profil = profilQuery.data;

  const meteoQuery = useQuery({
    queryKey: ['meteo', 'accueil', profil?.latitude, profil?.longitude],
    enabled: profil !== undefined,
    queryFn: async () => {
      let coordonnees:
        | { latitude: number; longitude: number }
        | undefined;

      if (profil?.latitude != null && profil.longitude != null) {
        coordonnees = {
          latitude: Number(profil.latitude),
          longitude: Number(profil.longitude),
        };
      }

      let ville = profil?.ville_defaut || 'Ma position';

      try {
        const permission =
          await Location.requestForegroundPermissionsAsync();

        if (permission.granted) {
          const position = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });

          coordonnees = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          ville = 'Ma position';

          try {
            const lieux = await Location.reverseGeocodeAsync(coordonnees);
            const lieu = lieux[0];
            ville =
              lieu?.city ||
              lieu?.subregion ||
              lieu?.region ||
              'Ma position';
          } catch {
            // La météo peut fonctionner même si le nom de ville est indisponible.
          }

          await api
            .patch('/profil', {
              ...coordonnees,
              ville_defaut: ville,
            })
            .catch(() => undefined);
        }
      } catch {
        // Si la permission ou le GPS échoue, on garde la position du profil.
      }

      const reponse = await api.get('/meteo', {
        params: coordonnees,
      });

      return {
        ...(reponse.data.data as Omit<Meteo, 'ville'>),
        ville,
        ...coordonnees,
      } as Meteo;
    },
  });

  const oublieesQuery = useQuery({
    queryKey: ['vetements', 'oubliees-accueil'],
    queryFn: async () =>
      (await api.get('/vetements', {
        params: { oubliees: 1, limit: 3 },
      })).data.data as Vetement[],
  });

  const generation = useMutation({
    mutationFn: async () => {
      const meteo = meteoQuery.data;
      const coordonnees = meteo?.latitude != null && meteo.longitude != null
        ? { latitude: meteo.latitude, longitude: meteo.longitude }
        : {};

      const reponse = await api.post('/tenues/generer', coordonnees);
      return reponse.data.data as Proposition;
    },
    onError: (erreur) => {
      Alert.alert(
        'Impossible de générer un look',
        messageErreur(erreur, 'Vérifiez votre connexion et votre dressing.'),
      );
    },
  });

  const enregistrement = useMutation({
    mutationFn: async (proposition: Proposition) => {
      const reponse = await api.post('/tenues', {
        vetement_ids: proposition.pieces.map((piece) => piece.id),
        temperature: proposition.contexte.temperature,
        description_meteo: proposition.contexte.description,
      });

      return reponse.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenues'] });
      Alert.alert('Look enregistré', 'Vous le retrouverez dans vos favoris.');
    },
    onError: (erreur) => {
      Alert.alert(
        'Enregistrement impossible',
        messageErreur(erreur, 'Réessayez dans un instant.'),
      );
    },
  });

  return {
    profil,
    meteoQuery,
    oublieesQuery,
    generation,
    enregistrement,
  };
}
