/** Prise de photo, envoi au scan et recuperation du detourage */

import { useMutation } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Alert } from "react-native";

import { analyserVetement } from "@/features/ajouter/services/captureVetementApi";
import type { Analyse, Detourage } from "@/features/ajouter/types";

const OPTIONS_PHOTO: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"],
  allowsEditing: true,
  aspect: [3, 4],
  quality: 0.7,
};

type Props = {
  onAnalyse: (analyse: Analyse) => void;
};

export function usePhotoVetement({ onAnalyse }: Props) {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [sourceScan, setSourceScan] = useState<"ia" | "couleur" | null>(null);
  const [detourage, setDetourage] = useState<Detourage | null>(null);

  const scan = useMutation({
    mutationFn: analyserVetement,
    onSuccess: (analyse) => {
      setSourceScan(analyse.source);
      setDetourage(analyse.detourage);
      onAnalyse(analyse);
    },
    onError: (erreur: any) => {
      setSourceScan(null);
      setDetourage(null);
      const detail = erreur.response
        ? "Le serveur a répondu " + erreur.response.status
        : erreur.message;
      Alert.alert(
        "Analyse impossible",
        detail + "\n\nRemplissez le formulaire à la main",
      );
    },
  });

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

  function viderPhoto() {
    setPhotoUri(null);
    setSourceScan(null);
    setDetourage(null);
  }

  return {
    photoUri,
    sourceScan,
    detourage,
    scanEnCours: scan.isPending,
    prendrePhoto,
    choisirDansGalerie,
    viderPhoto,
  };
}
