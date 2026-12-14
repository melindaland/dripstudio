/** Lecture et retrait d'un vetement du dressing */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { Alert } from "react-native";

import { api } from "@/services/api";
import type { Vetement } from "@/types/dressing";

export function useDetailVetement(id: string) {
  const queryClient = useQueryClient();

  const vetementQuery = useQuery({
    queryKey: ["vetement", id],
    queryFn: async () =>
      (await api.get(`/vetements/${id}`)).data.data as Vetement,
    enabled: Boolean(id),
  });

  /**
   * Retrait du dressing
   */
  const retraitMutation = useMutation({
    mutationFn: async () => {
      await api.delete(`/vetements/${id}`);
    },
    onSuccess: () => {
      router.back();
      queryClient.removeQueries({ queryKey: ["vetement", id] });
      void queryClient.invalidateQueries({ queryKey: ["vetements"] });
      void queryClient.invalidateQueries({ queryKey: ["tenues"] });
    },
    onError: () =>
      Alert.alert("Retrait impossible", "Réessayez dans un instant."),
  });

  /**
   * Confirmation avant retrait : l application ne propose pas d annulation
   */
  function demanderRetrait(nom: string) {
    Alert.alert(
      "Retirer cette pièce ?",
      `« ${nom} » disparaîtra de votre dressing et des tenues enregistrées.`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Retirer",
          style: "destructive",
          onPress: () => retraitMutation.mutate(),
        },
      ],
    );
  }

  return { vetementQuery, retraitMutation, demanderRetrait };
}
