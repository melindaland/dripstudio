/** Lecture, favori, port et suppression d'une tenue */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { Alert } from "react-native";

import { api } from "@/services/api";
import type { Tenue } from "@/types/tenues";

export function useDetailTenue(id: string) {
  const queryClient = useQueryClient();

  const tenueQuery = useQuery({
    queryKey: ["tenue", id],
    queryFn: async () =>
      (await api.get(`/tenues/${id}`)).data.data as Tenue,
    enabled: Boolean(id),
  });

  const favoriMutation = useMutation({
    mutationFn: async (tenue: Tenue) =>
      (
        await api.patch(`/tenues/${tenue.id}/favori`, {
          est_favori: !tenue.est_favori,
        })
      ).data.data as Tenue,
    onSuccess: (tenue) => {
      queryClient.setQueryData(["tenue", id], tenue);
      queryClient.invalidateQueries({ queryKey: ["tenues"] });
    },
    onError: () =>
      Alert.alert("Mise à jour impossible", "Réessayez dans un instant."),
  });

  const porterMutation = useMutation({
    mutationFn: async () => api.post(`/tenues/${id}/porter`, {}),
    onSuccess: (reponse) => {
      queryClient.invalidateQueries({ queryKey: ["vetements"] });
      const nouveau = reponse.data.data.nouveau_port;
      Alert.alert(
        nouveau ? "Tenue enregistrée comme portée" : "Déjà notée aujourd’hui",
        nouveau
          ? "Le dressing a été mis à jour."
          : "Cette tenue était déjà marquée comme portée aujourd’hui.",
      );
    },
    onError: () =>
      Alert.alert("Action impossible", "Réessayez dans un instant."),
  });

  /**
   * Suppression de la tenue
   *
   * Suppression douce cote API : les pieces restent dans le dressing
   */
  const suppressionMutation = useMutation({
    mutationFn: async () => {
      await api.delete(`/tenues/${id}`);
    },
    onSuccess: () => {
      router.back();
      queryClient.removeQueries({ queryKey: ["tenue", id] });
      void queryClient.invalidateQueries({ queryKey: ["tenues"] });
      // Le look du jour peut etre cette tenue : il redevient non enregistre
      void queryClient.invalidateQueries({ queryKey: ["look-du-jour"] });
    },
    onError: () =>
      Alert.alert("Suppression impossible", "Réessayez dans un instant."),
  });

  /**
   * Confirmation avant suppression : l application ne propose pas d annulation
   */
  function demanderSuppression(titre: string) {
    Alert.alert(
      "Supprimer cette tenue ?",
      `« ${titre} » disparaîtra de vos tenues enregistrées. Les pièces restent dans votre dressing.`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => suppressionMutation.mutate(),
        },
      ],
    );
  }

  return {
    tenueQuery,
    favoriMutation,
    porterMutation,
    suppressionMutation,
    demanderSuppression,
  };
}
