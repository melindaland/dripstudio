import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Alert } from "react-native";

import { api } from "@/services/api";
import type { PropositionTenue } from "@/types/tenues";

type TenueEnregistree = { id: number };
type ResultatPort = { tenueId: number; nouveauPort: boolean };

function messageErreur(erreur: unknown, secours: string): string {
  const reponse = erreur as { response?: { data?: { message?: string } } };
  return reponse.response?.data?.message ?? secours;
}

function donneesTenue(proposition: PropositionTenue) {
  return {
    vetement_ids: proposition.pieces.map((piece) => piece.id),
    temperature: proposition.contexte.temperature,
    description_meteo: proposition.contexte.description,
  };
}

export function useGenerationVetement(vetementId: string) {
  const queryClient = useQueryClient();
  const [idee, setIdee] = useState(0);
  const [tenueId, setTenueId] = useState<number | null>(null);
  const [porteeAujourdHui, setPorteeAujourdHui] = useState(false);

  const propositionQuery = useQuery({
    queryKey: ["generation-vetement", vetementId, idee],
    enabled: Boolean(vetementId),
    retry: false,
    staleTime: 0,
    gcTime: 0,
    queryFn: async () =>
      (
        await api.post("/tenues/generer", {
          vetement_id: Number(vetementId),
        })
      ).data.data as PropositionTenue,
  });

  const enregistrerMutation = useMutation({
    mutationFn: async (proposition: PropositionTenue) => {
      const reponse = await api.post("/tenues", donneesTenue(proposition));
      return reponse.data.data as TenueEnregistree;
    },
    onSuccess: (tenue) => {
      setTenueId(tenue.id);
      void queryClient.invalidateQueries({ queryKey: ["tenues"] });
      Alert.alert("Look enregistré", "Vous le retrouverez dans vos tenues.");
    },
    onError: (erreur) =>
      Alert.alert(
        "Enregistrement impossible",
        messageErreur(erreur, "Réessayez dans un instant."),
      ),
  });

  const porterMutation = useMutation({
    mutationFn: async (proposition: PropositionTenue): Promise<ResultatPort> => {
      let id = tenueId;

      if (id === null) {
        const enregistrement = await api.post(
          "/tenues",
          donneesTenue(proposition),
        );
        id = enregistrement.data.data.id as number;
        setTenueId(id);
        void queryClient.invalidateQueries({ queryKey: ["tenues"] });
      }

      const reponse = await api.post(`/tenues/${id}/porter`, {
        temperature_reelle: proposition.contexte.temperature,
      });

      return {
        tenueId: id,
        nouveauPort: Boolean(reponse.data.data.nouveau_port),
      };
    },
    onSuccess: ({ tenueId: id, nouveauPort }) => {
      setTenueId(id);
      setPorteeAujourdHui(true);
      void queryClient.invalidateQueries({ queryKey: ["tenues"] });
      void queryClient.invalidateQueries({ queryKey: ["vetements"] });
      Alert.alert(
        nouveauPort ? "Tenue notée comme portée" : "Déjà notée aujourd’hui",
        nouveauPort
          ? "La tenue et ses pièces ont été enregistrées comme portées aujourd’hui."
          : "Cette tenue était déjà notée comme portée aujourd’hui.",
      );
    },
    onError: (erreur) =>
      Alert.alert(
        "Impossible de noter la tenue comme portée",
        messageErreur(erreur, "Réessayez dans un instant."),
      ),
  });

  function autreIdee() {
    setTenueId(null);
    setPorteeAujourdHui(false);
    enregistrerMutation.reset();
    porterMutation.reset();
    setIdee((valeur) => valeur + 1);
  }

  return {
    propositionQuery,
    enregistrerMutation,
    porterMutation,
    tenueEnregistree: tenueId !== null,
    porteeAujourdHui,
    autreIdee,
    messageGeneration: propositionQuery.isError
      ? messageErreur(
          propositionQuery.error,
          "Vérifiez votre connexion et les pièces de votre dressing.",
        )
      : null,
  };
}
