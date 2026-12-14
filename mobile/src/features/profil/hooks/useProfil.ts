/** Lecture et mise a jour du profil */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

import { api } from "@/services/api";
import type { Profil, ProfilModifiable } from "@/types/profil";

export function useProfil() {
  const queryClient = useQueryClient();

  const profilQuery = useQuery({
    queryKey: ["profil"],
    queryFn: async () => (await api.get("/profil")).data.data as Profil,
  });

  const enregistrement = useMutation({
    mutationFn: async (champs: ProfilModifiable) =>
      (await api.patch("/profil", champs)).data.data as Profil,

    onSuccess: (profil) => {
      /**
       * accueil affiche la nouvelle ville sans attendre un rechargement
       */
      queryClient.setQueryData(["profil"], profil);

      // La météo dépend de la ville par défaut
      queryClient.invalidateQueries({ queryKey: ["meteo"] });

      Alert.alert("Profil enregistré", "Vos informations sont à jour.");
    },

    onError: () =>
      Alert.alert("Enregistrement impossible", "Réessayez dans un instant."),
  });

  return { profilQuery, enregistrement };
}
