/** Charge les tenues enregistrees affichees sur l'accueil */

import { useQuery } from "@tanstack/react-query";

import { api } from "@/services/api";
import type { Tenue } from "@/types/tenues";

export function useLooksEnregistres() {
  return useQuery({
    queryKey: ["tenues", "accueil"],
    queryFn: async () => (await api.get("/tenues")).data.data as Tenue[],
  });
}
