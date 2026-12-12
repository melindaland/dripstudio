import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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

  return { tenueQuery, favoriMutation, porterMutation };
}
