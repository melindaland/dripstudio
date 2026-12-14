/** Appels d'API pour creer un vetement avec sa photo */

import { api } from "@/services/api";
import type { Analyse } from "@/features/ajouter/types";

type DonneesVetement = {
  photoUri: string;
  categorieId: number;
  nom: string;
  couleurHex: string | null;
  motif: string;
  tempMin: string;
  tempMax: string;
  jetonDetourage: string | null;
};

function fichierPhoto(uri: string, nomFichier: string) {
  return { uri, name: nomFichier, type: "image/jpeg" } as any;
}

export async function analyserVetement(uri: string): Promise<Analyse> {
  const donnees = new FormData();
  donnees.append("photo", fichierPhoto(uri, "scan.jpg"));

  const reponse = await api.post("/vetements/analyser", donnees, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 45000,
  });

  return reponse.data.data as Analyse;
}

export async function enregistrerVetement(vetement: DonneesVetement) {
  const donnees = new FormData();
  donnees.append("photo", fichierPhoto(vetement.photoUri, "vetement.jpg"));
  donnees.append("categorie_id", String(vetement.categorieId));
  donnees.append("nom", vetement.nom.trim());
  if (vetement.couleurHex) donnees.append("couleur_hex", vetement.couleurHex);
  if (vetement.motif.trim()) donnees.append("motif", vetement.motif.trim());
  donnees.append("temp_min", vetement.tempMin);
  donnees.append("temp_max", vetement.tempMax);

  // L'API retrouve le PNG détouré grâce à ce jeton et le rangeà côté de la photo d'origine
  if (vetement.jetonDetourage) {
    donnees.append("jeton_detourage", vetement.jetonDetourage);
  }

  const reponse = await api.post("/vetements", donnees, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 30000,
  });

  return reponse.data.data;
}
