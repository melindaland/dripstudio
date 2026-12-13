import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert } from "react-native";

import { api } from "@/services/api";
import {
  analyserVetement,
  enregistrerVetement,
} from "@/features/ajouter/services/captureVetementApi";
import type { Categorie, Detourage } from "@/features/ajouter/types";

const OPTIONS_PHOTO: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"],
  allowsEditing: true,
  aspect: [3, 4],
  quality: 0.7,
};

/**
 * Toute la logique de l'écran de capture
 *
 * L'écran ne s'occupe plus que de l'affichage, ce hook gère l'état,
 * la prise de photo, le scan automatique et l'enregistrement
 */
export function useCaptureVetement() {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [categorieId, setCategorieId] = useState<number | null>(null);
  const [nom, setNom] = useState("");
  const [motif, setMotif] = useState("");
  const [couleurHex, setCouleurHex] = useState<string | null>(null);
  const [tempMin, setTempMin] = useState("");
  const [tempMax, setTempMax] = useState("");
  const [sourceScan, setSourceScan] = useState<"ia" | "couleur" | null>(null);
  const [detourage, setDetourage] = useState<Detourage | null>(null);

  const queryClient = useQueryClient();

  // Même queryKey que l'écran dressing, donc le cache est partagé
  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () =>
      (await api.get("/categories")).data.data as Categorie[],
  });

  /** Choisir une catégorie préremplit la plage de température */
  function choisirCategorie(categorie: Categorie) {
    setCategorieId(categorie.id);
    setTempMin(String(categorie.temperatures_defaut.min));
    setTempMax(String(categorie.temperatures_defaut.max));
  }

  function viderFormulaire() {
    setPhotoUri(null);
    setCategorieId(null);
    setNom("");
    setMotif("");
    setCouleurHex(null);
    setTempMin("");
    setTempMax("");
    setSourceScan(null);
    setDetourage(null);
  }

  // ═══════════ Le scan, lancé dès qu'une photo est choisie ═══════════

  const scan = useMutation({
    mutationFn: analyserVetement,

    onSuccess: (analyse) => {
      setSourceScan(analyse.source);
      setDetourage(analyse.detourage);

      // La catégorie en premier, car elle pose aussi les températures
      if (analyse.categorie_id) {
        const trouvee = categories?.find((c) => c.id === analyse.categorie_id);
        if (trouvee) choisirCategorie(trouvee);
      }

      if (analyse.couleur_hex) setCouleurHex(analyse.couleur_hex);
      if (analyse.motif) setMotif(analyse.motif);
      if (analyse.nom_suggere) setNom(analyse.nom_suggere);
    },

    // Un scan raté ne bloque pas la saisie, mais on le dit
    onError: (erreur: any) => {
      setSourceScan(null);
      setDetourage(null);
      const detail = erreur.response
        ? `Le serveur a répondu ${erreur.response.status}`
        : erreur.message;
      Alert.alert(
        "Analyse impossible",
        `${detail}\n\nRemplissez le formulaire à la main`,
      );
    },
  });

  // ═══════════════════════ Les deux sources ═══════════════════════

  /**
   * Une nouvelle photo rend l'ancien détourage caduc
   *
   * Sans cette remise à zéro, on enregistrerait le détourage de la
   * photo précédente avec la nouvelle photo
   */
  function utiliserPhoto(uri: string) {
    setPhotoUri(uri);
    setDetourage(null);
    scan.mutate(uri);
  }

  async function prendrePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Autorisation refusée",
        "DripStudio a besoin de l'appareil photo",
      );
      return;
    }
    const resultat = await ImagePicker.launchCameraAsync(OPTIONS_PHOTO);
    if (!resultat.canceled) {
      utiliserPhoto(resultat.assets[0].uri);
    }
  }

  async function choisirDansGalerie() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Autorisation refusée",
        "DripStudio a besoin d’accéder à vos photos",
      );
      return;
    }
    const resultat = await ImagePicker.launchImageLibraryAsync(OPTIONS_PHOTO);
    if (!resultat.canceled) {
      utiliserPhoto(resultat.assets[0].uri);
    }
  }

  // ═════════════════════ L'enregistrement final ═════════════════════

  const envoi = useMutation({
    mutationFn: async () =>
      enregistrerVetement({
        photoUri: photoUri!,
        categorieId: categorieId!,
        nom,
        couleurHex,
        motif,
        tempMin,
        tempMax,
        jetonDetourage: detourage?.jeton ?? null,
      }),

    onSuccess: () => {
      // Signale que la liste des vêtements est périmée
      queryClient.invalidateQueries({ queryKey: ["vetements"] });
      Alert.alert("Enregistré", `${nom} a rejoint votre dressing`);
      viderFormulaire();
    },

    onError: (erreur: any) => {
      // Laravel renvoie un 422 avec un objet "errors" listant les champs fautifs
      const champs = erreur.response?.data?.errors;
      const detail = champs
        ? Object.values(champs).flat().join("\n")
        : erreur.message;
      Alert.alert("Échec de l’enregistrement", detail);
    },
  });

  return {
    categories,
    photoUri,
    categorieId,
    nom,
    motif,
    couleurHex,
    tempMin,
    tempMax,
    sourceScan,
    detourage,
    setNom,
    setMotif,
    setCouleurHex,
    setTempMin,
    setTempMax,
    choisirCategorie,
    viderFormulaire,
    prendrePhoto,
    choisirDansGalerie,
    enregistrer: () => envoi.mutate(),
    scanEnCours: scan.isPending,
    envoiEnCours: envoi.isPending,

    /**
     * Le détourage réussi est une condition d'enregistrement
     *
     * Aucun vêtement n'entre dans le dressing sans sa version
     * détourée : si elle échoue, il faut reprendre la photo
     */
    formulaireComplet:
      photoUri !== null &&
      categorieId !== null &&
      nom.trim().length > 0 &&
      detourage?.reussi === true,
  };
}

export type CaptureVetementController = ReturnType<typeof useCaptureVetement>;
