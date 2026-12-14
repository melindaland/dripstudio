/** Appels d'API d'inscription, de connexion et de deconnexion */

import { api } from "@/services/api";
import type {
  IdentifiantsConnexion,
  IdentifiantsInscription,
  Session,
  Utilisateur,
} from "../types";

export async function inscrire(
  identifiants: IdentifiantsInscription,
): Promise<Session> {
  return (await api.post("/inscription", identifiants)).data.data as Session;
}

export async function connecter(
  identifiants: IdentifiantsConnexion,
): Promise<Session> {
  return (await api.post("/connexion", identifiants)).data.data as Session;
}

export async function deconnecter(): Promise<void> {
  await api.post("/deconnexion", {});
}

/** Sert à vérifier qu'un jeton retrouvé au démarrage est encore valable */
export async function recupererUtilisateur(): Promise<Utilisateur> {
  return (await api.get("/moi")).data.data as Utilisateur;
}
