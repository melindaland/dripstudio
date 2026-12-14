/** Charge les tenues enregistrees et gere le filtre favoris */

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { api } from "@/services/api";
import type { Tenue } from "@/types/tenues";

export function useTenues() {
  const [favorisSeulement, setFavorisSeulement] = useState(false);

  const tenuesQuery = useQuery({
    queryKey: ["tenues", favorisSeulement],
    queryFn: async () => {
      const reponse = await api.get("/tenues", {
        params: favorisSeulement ? { favoris: 1 } : {},
      });
      return reponse.data.data as Tenue[];
    },
  });

  return { favorisSeulement, setFavorisSeulement, tenuesQuery };
}
