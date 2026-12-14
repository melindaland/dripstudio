/** Etat du dressing : filtre envoye a l'API, recherche locale */

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { api } from "@/services/api";
import type { Filtre, Vetement } from "@/types/dressing";

export function useDressing() {
  const [filtre, setFiltre] = useState<Filtre>('tous');
  const [recherche, setRecherche] = useState('');

  const vetementsQuery = useQuery({
    queryKey: ['vetements', filtre],
    queryFn: async () => {
      const params: Record<string, string | number> = {};

      if (filtre !== 'tous' && filtre !== 'oubliees') {
        params.emplacement = filtre;
      } else if (filtre === 'oubliees') {
        params.oubliees = 1;
      }

      const reponse = await api.get('/vetements', { params });
      return reponse.data.data as Vetement[];
    },
  });

  const vetementsFiltres = (vetementsQuery.data ?? []).filter((vetement) => {
    const terme = recherche.trim().toLocaleLowerCase('fr');
    if (!terme) return true;

    return (
      vetement.nom.toLocaleLowerCase('fr').includes(terme) ||
      vetement.categorie?.nom.toLocaleLowerCase('fr').includes(terme)
    );
  });

  return {
    filtre,
    setFiltre,
    recherche,
    setRecherche,
    vetementsQuery,
    vetementsFiltres,
  };
}
