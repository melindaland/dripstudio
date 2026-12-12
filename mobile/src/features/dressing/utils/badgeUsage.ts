import type { Vetement } from "@/types/dressing";

export function badgeUsage(vetement: Vetement): string {
  if (vetement.usage.jamais_porte) return 'Jamais portée';

  const date = vetement.usage.derniere_fois_porte;
  if (!date) return `${vetement.usage.nb_ports} port(s)`;

  const derniereFois = new Date(date);
  const maintenant = new Date();
  const mois =
    (maintenant.getFullYear() - derniereFois.getFullYear()) * 12 +
    maintenant.getMonth() -
    derniereFois.getMonth();

  return mois > 0 ? `${mois} mois` : 'Ce mois-ci';
}
