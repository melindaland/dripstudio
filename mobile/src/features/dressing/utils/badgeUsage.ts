/** Calcule le texte du badge d'usage d'une piece */

import type { Vetement } from "@/types/dressing";

export type InfoBadgeUsage = {
  texte: string;
  accent: boolean;
};

/**
 * La piece jamais portee est mise en avant
 */
export function infoBadgeUsage(vetement: Vetement): InfoBadgeUsage {
  if (vetement.usage.jamais_porte) {
    return { texte: "Jamais portée", accent: true };
  }

  const date = vetement.usage.derniere_fois_porte;

  if (!date) {
    const nombre = vetement.usage.nb_ports;
    return { texte: `Porté ${nombre} fois`, accent: false };
  }

  const derniereFois = new Date(date);
  const maintenant = new Date();

  const mois =
    (maintenant.getFullYear() - derniereFois.getFullYear()) * 12 +
    maintenant.getMonth() -
    derniereFois.getMonth();

  return { texte: mois > 0 ? `${mois} mois` : "Ce mois-ci", accent: false };
}

/**
 * Ancien badge qui ne met pas les piece jamais portés en avant
 */
export function badgeUsage(vetement: Vetement): string {
  return infoBadgeUsage(vetement).texte;
}
