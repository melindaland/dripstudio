import { useQuery } from "@tanstack/react-query";

import { api } from "@/services/api";
import type { Vetement } from "@/types/dressing";

export function useDetailVetement(id: string) {
  const vetementQuery = useQuery({
    queryKey: ["vetement", id],
    queryFn: async () =>
      (await api.get(`/vetements/${id}`)).data.data as Vetement,
    enabled: Boolean(id),
  });

  return { vetementQuery };
}
