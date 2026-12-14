/** Appels d'API pour modifier un vetement */

import { api } from "@/services/api";
import type { Vetement } from "@/types/dressing";

export type PhotoEdition = {
  uri: string;
  nom: string;
  type: string;
};

export type DonneesEditionVetement = {
  id: string;
  categorieId: number;
  nom: string;
  couleurHex: string | null;
  motif: string;
  tempMin: number;
  tempMax: number;
  impermeable: boolean;
  coupeVent: boolean;
  photo: PhotoEdition | null;
};

function champsVetement(donnees: DonneesEditionVetement) {
  return {
    categorie_id: donnees.categorieId,
    nom: donnees.nom.trim(),
    couleur_hex: donnees.couleurHex,
    motif: donnees.motif.trim() || null,
    temp_min: donnees.tempMin,
    temp_max: donnees.tempMax,
    impermeable: donnees.impermeable,
    coupe_vent: donnees.coupeVent,
  };
}

export async function modifierVetement(
  donnees: DonneesEditionVetement,
): Promise<Vetement> {
  if (!donnees.photo) {
    const reponse = await api.patch(
      `/vetements/${donnees.id}`,
      champsVetement(donnees),
    );
    return reponse.data.data as Vetement;
  }

  const formulaire = new FormData();
  formulaire.append("_method", "PATCH");
  formulaire.append("categorie_id", String(donnees.categorieId));
  formulaire.append("nom", donnees.nom.trim());
  formulaire.append("couleur_hex", donnees.couleurHex ?? "");
  formulaire.append("motif", donnees.motif.trim());
  formulaire.append("temp_min", String(donnees.tempMin));
  formulaire.append("temp_max", String(donnees.tempMax));
  formulaire.append("impermeable", donnees.impermeable ? "1" : "0");
  formulaire.append("coupe_vent", donnees.coupeVent ? "1" : "0");
  formulaire.append("photo", {
    uri: donnees.photo.uri,
    name: donnees.photo.nom,
    type: donnees.photo.type,
  } as any);

  const reponse = await api.post(`/vetements/${donnees.id}`, formulaire, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 30000,
  });

  return reponse.data.data as Vetement;
}
