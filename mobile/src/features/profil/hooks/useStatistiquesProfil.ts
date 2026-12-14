/** Compte les pieces, les tenues et les pieces jamais portees */

import { useQuery } from "@tanstack/react-query";

import { api } from "@/services/api";
import type { Vetement } from "@/types/dressing";
import type { Tenue } from "@/types/tenues";

export type StatistiquesProfil = {
  nombrePieces: number;
  jamaisPortees: number;
  looksFavoris: number;
};

export function useStatistiquesProfil() {
  return useQuery({
    queryKey: ["statistiques-profil"],
    queryFn: async (): Promise<StatistiquesProfil> => {
      const [reponseVetements, reponseFavoris] = await Promise.all([
        api.get("/vetements"),
        api.get("/tenues", { params: { favoris: 1 } }),
      ]);

      const vetements = reponseVetements.data.data as Vetement[];
      const favoris = reponseFavoris.data.data as Tenue[];

      return {
        nombrePieces: vetements.length,
        jamaisPortees: vetements.filter((vetement) => vetement.usage.jamais_porte).length,
        looksFavoris: favoris.length,
      };
    },
  });
}
