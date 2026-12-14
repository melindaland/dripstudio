/** Etat du formulaire d'ajout, du scan jusqu'a l'enregistrement */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Alert } from "react-native";

import { api } from "@/services/api";
import { enregistrerVetement } from "@/features/ajouter/services/captureVetementApi";
import { usePhotoVetement } from "@/features/ajouter/hooks/usePhotoVetement";
import type { Analyse, Categorie } from "@/features/ajouter/types";

export function useCaptureVetement() {
  const [categorieId, setCategorieId] = useState<number | null>(null);
  const [nom, setNom] = useState("");
  const [motif, setMotif] = useState("");
  const [couleurHex, setCouleurHex] = useState<string | null>(null);
  const [tempMin, setTempMin] = useState("");
  const [tempMax, setTempMax] = useState("");

  const queryClient = useQueryClient();

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () =>
      (await api.get("/categories")).data.data as Categorie[],
  });

  function choisirCategorie(categorie: Categorie) {
    setCategorieId(categorie.id);
    setTempMin(String(categorie.temperatures_defaut.min));
    setTempMax(String(categorie.temperatures_defaut.max));
  }

  function appliquerAnalyse(analyse: Analyse) {
    if (analyse.categorie_id) {
      const trouvee = categories?.find(
        (categorie) => categorie.id === analyse.categorie_id,
      );
      if (trouvee) choisirCategorie(trouvee);
    }

    if (analyse.couleur_hex) setCouleurHex(analyse.couleur_hex);
    if (analyse.motif) setMotif(analyse.motif);
    if (analyse.nom_suggere) setNom(analyse.nom_suggere);
  }

  const photo = usePhotoVetement({ onAnalyse: appliquerAnalyse });

  function viderFormulaire() {
    photo.viderPhoto();
    setCategorieId(null);
    setNom("");
    setMotif("");
    setCouleurHex(null);
    setTempMin("");
    setTempMax("");
  }

  const envoi = useMutation({
    mutationFn: async () =>
      enregistrerVetement({
        photoUri: photo.photoUri!,
        categorieId: categorieId!,
        nom,
        couleurHex,
        motif,
        tempMin,
        tempMax,
        jetonDetourage: photo.detourage?.jeton ?? null,
      }),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vetements"] });
      Alert.alert("Enregistré", nom + " a rejoint votre dressing");
      viderFormulaire();
    },

    onError: (erreur: any) => {
      const champs = erreur.response?.data?.errors;
      const detail = champs
        ? Object.values(champs).flat().join("\n")
        : erreur.message;
      Alert.alert("Échec de l’enregistrement", detail);
    },
  });

  return {
    categories,
    photoUri: photo.photoUri,
    categorieId,
    nom,
    motif,
    couleurHex,
    tempMin,
    tempMax,
    sourceScan: photo.sourceScan,
    detourage: photo.detourage,
    setNom,
    setMotif,
    setCouleurHex,
    setTempMin,
    setTempMax,
    choisirCategorie,
    viderFormulaire,
    prendrePhoto: photo.prendrePhoto,
    choisirDansGalerie: photo.choisirDansGalerie,
    enregistrer: () => envoi.mutate(),
    scanEnCours: photo.scanEnCours,
    envoiEnCours: envoi.isPending,
    formulaireComplet:
      photo.photoUri !== null &&
      categorieId !== null &&
      nom.trim().length > 0 &&
      photo.detourage?.reussi === true,
  };
}

export type CaptureVetementController = ReturnType<typeof useCaptureVetement>;
