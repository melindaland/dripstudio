import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert } from "react-native";

import { api } from "@/services/api";
import type { Analyse, Categorie } from "@/types/dripstudio";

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
  }

  /** Construit l'objet fichier attendu par React Native */
  function fichierPhoto(uri: string, nomFichier: string) {
    return { uri, name: nomFichier, type: "image/jpeg" } as any;
  }

  // ═══════════ Le scan, lancé dès qu'une photo est choisie ═══════════

  const scan = useMutation({
    mutationFn: async (uri: string) => {
      const donnees = new FormData();
      donnees.append("photo", fichierPhoto(uri, "scan.jpg"));

      const reponse = await api.post("/vetements/analyser", donnees, {
        headers: { "Content-Type": "multipart/form-data" },
        // Le scan interroge un service externe et met 10 à 25 secondes
        // Les 10 secondes par défaut du client coupaient trop tôt
        timeout: 45000,
      });
      return reponse.data.data as Analyse;
    },

    onSuccess: (analyse) => {
      setSourceScan(analyse.source);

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
      setPhotoUri(resultat.assets[0].uri);
      scan.mutate(resultat.assets[0].uri);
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
      setPhotoUri(resultat.assets[0].uri);
      scan.mutate(resultat.assets[0].uri);
    }
  }

  // ═════════════════════ L'enregistrement final ═════════════════════

  const envoi = useMutation({
    mutationFn: async () => {
      const donnees = new FormData();
      donnees.append("photo", fichierPhoto(photoUri!, "vetement.jpg"));
      donnees.append("categorie_id", String(categorieId));
      donnees.append("nom", nom.trim());
      if (couleurHex) donnees.append("couleur_hex", couleurHex);
      if (motif.trim()) donnees.append("motif", motif.trim());
      donnees.append("temp_min", tempMin);
      donnees.append("temp_max", tempMax);

      const reponse = await api.post("/vetements", donnees, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 30000,
      });
      return reponse.data.data;
    },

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
    formulaireComplet:
      photoUri !== null && categorieId !== null && nom.trim().length > 0,
  };
}

export type CaptureVetementController = ReturnType<typeof useCaptureVetement>;
