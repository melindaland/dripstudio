import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import * as Location from "expo-location";
import * as SecureStore from "expo-secure-store";
import { Alert } from "react-native";

import { useAuth } from "../../auth/AuthProvider";
import { api, messageErreur } from "@/services/api";
import type { LookDuJour, Meteo, Proposition, Vetement } from "@/types/accueil";
import type { Profil } from "@/types/profil";

/**
 * Le look du jour est garde sur le telephone, une fois par jour
 *
 * Seulement les identifiants : SecureStore n'aime pas les longues
 * valeurs, et les photos se relisent depuis l'API
 */
type LookMemorise = {
  date: string;
  ids: number[];
  contexte: Proposition["contexte"];
  enregistre: boolean;
  tenueId?: number;
  porte?: boolean;
};

function aujourdhui(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

async function memoriser(cle: string, look: LookDuJour) {
  const valeur: LookMemorise = {
    date: aujourdhui(),
    ids: look.pieces.map((piece) => piece.id),
    contexte: look.contexte,
    enregistre: look.enregistre,
    tenueId: look.tenueId,
    porte: look.porte,
  };
  await SecureStore.setItemAsync(cle, JSON.stringify(valeur)).catch(() => undefined);
}

/** Relit le look de ce jour, si ses pieces sont toujours au dressing */
async function relire(cle: string): Promise<LookDuJour | null> {
  const brut = await SecureStore.getItemAsync(cle).catch(() => null);
  if (!brut) return null;

  const memorise = JSON.parse(brut) as LookMemorise;
  if (memorise.date !== aujourdhui()) return null;

  const dressing = (await api.get('/vetements')).data.data as Vetement[];
  const pieces = memorise.ids
    .map((id) => dressing.find((vetement) => vetement.id === id))
    .filter((piece): piece is Vetement => piece !== undefined);

  // Une piece retiree depuis le matin : on recompose
  if (pieces.length !== memorise.ids.length) return null;

  return {
    pieces,
    contexte: memorise.contexte,
    enregistre: memorise.enregistre,
    tenueId: memorise.tenueId,
    porte: memorise.porte,
  };
}

export function useAccueil() {
  const queryClient = useQueryClient();
  const { utilisateur } = useAuth();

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

  const meteo = meteoQuery.data;

  /** Genere une tenue pour la meteo du jour */
  async function generer(): Promise<LookDuJour> {
    // Sans coordonnees, l'API reprend la derniere position du profil
    const coordonnees = meteo?.latitude != null && meteo.longitude != null
      ? { latitude: meteo.latitude, longitude: meteo.longitude }
      : {};

    const reponse = await api.post('/tenues/generer', coordonnees);
    return { ...(reponse.data.data as Proposition), enregistre: false };
  }

  // le look change tout seul pr jour
  const cleLook = ['look-du-jour', utilisateur?.id, aujourdhui()];
  const cleStockage = `dripstudio.look.${utilisateur?.id}`;

  const lookQuery = useQuery({
    queryKey: cleLook,
    // Attend la meteo, pour generer avec la position du jour
    enabled: utilisateur !== null && (meteo !== undefined || meteoQuery.isError),
    staleTime: Infinity,
    // pas assez de vetements
    retry: false,
    queryFn: async () => {
      const memorise = await relire(cleStockage).catch(() => null);
      if (memorise) return memorise;

      const look = await generer();
      await memoriser(cleStockage, look);
      return look;
    },
  });

  const regeneration = useMutation({
    mutationFn: generer,
    onSuccess: async (look) => {
      queryClient.setQueryData(cleLook, look);
      await memoriser(cleStockage, look);
    },
    onError: (erreur) => {
      Alert.alert(
        'Impossible de proposer un autre look',
        messageErreur(erreur, 'Vérifiez votre connexion et votre dressing.'),
      );
    },
  });

  /** Enregistre le look en base et renvoie l'identifiant de la tenue */
  async function enregistrerTenue(look: LookDuJour): Promise<number> {
    const reponse = await api.post('/tenues', {
      vetement_ids: look.pieces.map((piece) => piece.id),
      temperature: look.contexte.temperature,
      description_meteo: look.contexte.description,
    });
    return reponse.data.data.id as number;
  }

  const enregistrement = useMutation({
    mutationFn: async (look: LookDuJour) => {
      const tenueId = await enregistrerTenue(look);
      return { ...look, enregistre: true, tenueId };
    },
    onSuccess: async (look) => {
      queryClient.setQueryData(cleLook, look);
      void queryClient.invalidateQueries({ queryKey: ['tenues'] });
      await memoriser(cleStockage, look);
    },
    onError: (erreur) => {
      Alert.alert(
        'Enregistrement impossible',
        messageErreur(erreur, 'Réessayez dans un instant.'),
      );
    },
  });

  /**
   * Porter le look : seul un port fait disparaitre le badge Jamais portee
   *
   * Un port se note sur une tenue en base : on l'enregistre d'abord
   * si ce n'est pas deja fait
   */
  const port = useMutation({
    mutationFn: async (look: LookDuJour) => {
      let tenueId = look.tenueId ?? (await enregistrerTenue(look));

      try {
        await api.post(`/tenues/${tenueId}/porter`, {});
      } catch (erreur) {
        // La tenue memorisee a pu etre supprimee depuis l onglet Tenues :
        // on la reenregistre avant de noter le port
        if (isAxiosError(erreur) && erreur.response?.status === 404) {
          tenueId = await enregistrerTenue(look);
          await api.post(`/tenues/${tenueId}/porter`, {});
        } else {
          throw erreur;
        }
      }

      return { ...look, enregistre: true, tenueId, porte: true };
    },
    onSuccess: async (look) => {
      queryClient.setQueryData(cleLook, look);
      void queryClient.invalidateQueries({ queryKey: ['tenues'] });
      void queryClient.invalidateQueries({ queryKey: ['vetements'] });
      await memoriser(cleStockage, look);
    },
    onError: (erreur) => {
      Alert.alert(
        'Action impossible',
        messageErreur(erreur, 'Réessayez dans un instant.'),
      );
    },
  });

  return {
    profil,
    meteoQuery,
    oublieesQuery,
    lookQuery,
    erreurLook: lookQuery.isError
      ? messageErreur(lookQuery.error, 'Impossible de composer un look pour le moment.')
      : null,
    regeneration,
    enregistrement,
    port,
  };
}