import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert } from "react-native";

import { api } from "@/services/api";
import type { Vetement } from "@/types/dressing";
import type { Categorie } from "@/features/ajouter/types";
import type { FormulaireVetement } from "@/features/ajouter/types/formulaireVetement";
import {
  modifierVetement,
  type PhotoEdition,
} from "@/features/ajouter/services/modifierVetementApi";

const OPTIONS_PHOTO: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"],
  allowsEditing: true,
  aspect: [3, 4],
  quality: 0.8,
};

type VetementEditable = Vetement & {
  categorie: { id: number; nom: string; emplacement: string } | null;
};

function messageErreur(erreur: unknown): string {
  const reponse = erreur as {
    response?: {
      data?: {
        message?: string;
        errors?: Record<string, string[]>;
      };
    };
  };
  const erreurs = reponse.response?.data?.errors;

  if (erreurs) return Object.values(erreurs).flat().join("\n");
  return reponse.response?.data?.message ?? "Réessayez dans un instant.";
}

export function useModifierVetement(id: string) {
  const queryClient = useQueryClient();
  const vetementQuery = useQuery({
    queryKey: ["vetement", id],
    queryFn: async () =>
      (await api.get(`/vetements/${id}`)).data.data as VetementEditable,
    enabled: Boolean(id),
  });
  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await api.get("/categories")).data.data as Categorie[],
  });

  const [formulairePour, setFormulairePour] = useState<string | null>(null);
  const [categorieId, setCategorieId] = useState<number | null>(null);
  const [nom, setNom] = useState("");
  const [motif, setMotif] = useState("");
  const [couleurHex, setCouleurHex] = useState<string | null>(null);
  const [tempMin, setTempMin] = useState("");
  const [tempMax, setTempMax] = useState("");
  const [impermeable, setImpermeable] = useState(false);
  const [coupeVent, setCoupeVent] = useState(false);
  const [photo, setPhoto] = useState<PhotoEdition | null>(null);

  useEffect(() => {
    const vetement = vetementQuery.data;
    if (!vetement || formulairePour === id) return;

    setCategorieId(vetement.categorie?.id ?? null);
    setNom(vetement.nom);
    setMotif(vetement.motif ?? "");
    setCouleurHex(vetement.couleur_hex);
    setTempMin(String(vetement.temperatures.min));
    setTempMax(String(vetement.temperatures.max));
    setImpermeable(vetement.impermeable);
    setCoupeVent(vetement.coupe_vent);
    setPhoto(null);
    setFormulairePour(id);
  }, [vetementQuery.data, formulairePour, id]);

  function choisirCategorie(categorie: Categorie) {
    setCategorieId(categorie.id);
    setTempMin(String(categorie.temperatures_defaut.min));
    setTempMax(String(categorie.temperatures_defaut.max));
  }

  async function choisirPhoto(source: "camera" | "galerie") {
    const permission =
      source === "camera"
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Autorisation refusée",
        source === "camera"
          ? "DripStudio a besoin de l'appareil photo."
          : "DripStudio a besoin d’accéder à vos photos.",
      );
      return;
    }

    const resultat =
      source === "camera"
        ? await ImagePicker.launchCameraAsync(OPTIONS_PHOTO)
        : await ImagePicker.launchImageLibraryAsync(OPTIONS_PHOTO);

    if (resultat.canceled) return;

    const asset = resultat.assets[0];
    const extension = asset.fileName?.split(".").pop() || "jpg";
    setPhoto({
      uri: asset.uri,
      nom: asset.fileName || `vetement.${extension}`,
      type: asset.mimeType || "image/jpeg",
    });
  }

  const tempMinNombre = Number(tempMin);
  const tempMaxNombre = Number(tempMax);
  const formulaireComplet =
    categorieId !== null &&
    nom.trim().length > 0 &&
    /^-?\d+$/.test(tempMin.trim()) &&
    /^-?\d+$/.test(tempMax.trim()) &&
    Number.isInteger(tempMinNombre) &&
    Number.isInteger(tempMaxNombre) &&
    tempMinNombre >= -40 &&
    tempMinNombre <= 50 &&
    tempMaxNombre >= -40 &&
    tempMaxNombre <= 50 &&
    tempMaxNombre >= tempMinNombre;

  const modifierMutation = useMutation({
    mutationFn: async () => {
      if (categorieId === null) throw new Error("Choisissez une catégorie.");
      return modifierVetement({
        id,
        categorieId,
        nom,
        couleurHex,
        motif,
        tempMin: tempMinNombre,
        tempMax: tempMaxNombre,
        impermeable,
        coupeVent,
        photo,
      });
    },
    onSuccess: (vetement) => {
      queryClient.setQueryData(["vetement", id], vetement);
      void queryClient.invalidateQueries({ queryKey: ["vetements"] });
      void queryClient.invalidateQueries({ queryKey: ["tenues"] });
      Alert.alert("Modifications enregistrées", `${vetement.nom} a été mis à jour.`, [
        { text: "OK", onPress: () => router.back() },
      ]);
    },
    onError: (erreur) =>
      Alert.alert("Modification impossible", messageErreur(erreur)),
  });

  const formulaire: FormulaireVetement = {
    categories: categoriesQuery.data,
    categorieId,
    nom,
    motif,
    couleurHex,
    tempMin,
    tempMax,
    setNom,
    setMotif,
    setCouleurHex,
    setTempMin,
    setTempMax,
    choisirCategorie,
  };

  return {
    vetement: vetementQuery.data,
    vetementQuery,
    categoriesQuery,
    formulaire,
    formulairePret: formulairePour === id,
    formulaireComplet,
    impermeable,
    setImpermeable,
    coupeVent,
    setCoupeVent,
    photo,
    photoAffichee: photo?.uri ?? vetementQuery.data?.photo_url ?? null,
    choisirPhoto,
    modifierMutation,
  };
}
