/** Fiche d'un vetement, avec ses actions modifier et retirer */

import { isAxiosError } from "axios";
import { router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { EcranErreur } from "@/components/feedback/EcranErreur";
import { Bouton } from "@/components/ui/Bouton";

import { InformationsDetailVetement } from "@/features/dressing/components/InformationsDetailVetement";
import { PhotoDetailVetement } from "@/features/dressing/components/PhotoDetailVetement";
import { useDetailVetement } from "@/features/dressing/hooks/useDetailVetement";
import { useMargeBas } from "@/theme/useCompact";
import { useTheme } from "@/theme/useTheme";
import { styles } from "./styles/detail-vetement.styles";

export default function DetailVetementScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { couleurs, familles } = useTheme();
  const margeBas = useMargeBas();
  const { vetementQuery, retraitMutation, demanderRetrait } =
    useDetailVetement(id);

  if (vetementQuery.isLoading) {
    return (
      <View style={[styles.centre, { backgroundColor: couleurs.fond }]}>
        <ActivityIndicator color={couleurs.lien} />
        <Text
          style={{
            color: couleurs.texteSecondaire,
            fontFamily: familles.corps,
          }}
        >
          Chargement du vêtement…
        </Text>
      </View>
    );
  }

  if (vetementQuery.isError) {
    const statut = isAxiosError(vetementQuery.error)
      ? vetementQuery.error.response?.status
      : undefined;
    if (statut === 404) {
      return (
        <EcranErreur
          titre="Vêtement introuvable"
          description="Cette pièce n’est peut-être plus dans votre dressing."
          actionPrincipale={{
            libelle: "Retour au dressing",
            onPress: () => router.back(),
          }}
          actionSecondaire={{
            libelle: "Accueil",
            onPress: () => router.replace("/"),
          }}
        />
      );
    }

    return (
      <EcranErreur
        titre="Vêtement indisponible"
        description="Le détail de cette pièce n’a pas pu être chargé."
        actionPrincipale={{
          libelle: "Réessayer",
          onPress: () => void vetementQuery.refetch(),
        }}
        actionSecondaire={{
          libelle: "Retour au dressing",
          onPress: () => router.back(),
        }}
      />
    );
  }

  const vetement = vetementQuery.data;
  if (!vetement) {
    return (
      <EcranErreur
        titre="Vêtement introuvable"
        description="Cette pièce n’est peut-être plus dans votre dressing."
        actionPrincipale={{
          libelle: "Retour au dressing",
          onPress: () => router.back(),
        }}
        actionSecondaire={{
          libelle: "Accueil",
          onPress: () => router.replace("/"),
        }}
      />
    );
  }

  return (
    <SafeAreaView
      style={[styles.ecran, { backgroundColor: couleurs.fond }]}
      edges={["top"]}
    >
      <ScrollView contentContainerStyle={{ paddingBottom: margeBas }}>
        <PhotoDetailVetement vetement={vetement} />
        <InformationsDetailVetement vetement={vetement} />

        <View style={[styles.stats, { paddingHorizontal: 20 }]}>
          <View style={{ flex: 1 }}>
            <Bouton
              libelle="Modifier"
              variante="secondaire"
              pleineLargeur
              onPress={() =>
                router.push({
                  pathname: "/modifier-vetement/[id]",
                  params: { id: String(vetement.id) },
                })
              }
            />
          </View>
          <View style={{ flex: 1 }}>
            <Bouton
              libelle="Retirer"
              variante="destructif"
              pleineLargeur
              chargement={retraitMutation.isPending}
              onPress={() => demanderRetrait(vetement.nom)}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
