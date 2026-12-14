/** Forme du formulaire de vetement, partagee par l'ajout et la modification */

import type { Categorie } from "@/features/ajouter/types";

export type FormulaireVetement = {
  categories?: Categorie[];
  categorieId: number | null;
  nom: string;
  motif: string;
  couleurHex: string | null;
  tempMin: string;
  tempMax: string;
  setNom: (valeur: string) => void;
  setMotif: (valeur: string) => void;
  setCouleurHex: (valeur: string | null) => void;
  setTempMin: (valeur: string) => void;
  setTempMax: (valeur: string) => void;
  choisirCategorie: (categorie: Categorie) => void;
  photoUri?: string | null;
  viderFormulaire?: () => void;
};
