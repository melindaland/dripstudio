import { isAxiosError } from "axios";
import { Image } from "expo-image";
import { ArrowLeft, EditPencil } from "iconoir-react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { EcranErreur } from "@/components/feedback/EcranErreur";

import { useDetailVetement } from "@/features/dressing/hooks/useDetailVetement";
import { useTheme } from "@/theme/useTheme";
import { styles } from "./styles/detail-vetement.styles";

export default function DetailVetementScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { couleurs, familles } = useTheme();
  const { vetementQuery } = useDetailVetement(id);

  if (vetementQuery.isLoading) {
    return (
      <View style={[styles.centre, { backgroundColor: couleurs.fond }]}>
        <ActivityIndicator color={couleurs.lien} />
        <Text style={{ color: couleurs.texteSecondaire, fontFamily: familles.corps }}>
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
          actionPrincipale={{ libelle: "Retour au dressing", onPress: () => router.back() }}
          actionSecondaire={{ libelle: "Accueil", onPress: () => router.replace("/") }}
        />
      );
    }

    return (
      <EcranErreur
        titre="Vêtement indisponible"
        description="Le détail de cette pièce n’a pas pu être chargé."
        actionPrincipale={{ libelle: "Réessayer", onPress: () => void vetementQuery.refetch() }}
        actionSecondaire={{ libelle: "Retour au dressing", onPress: () => router.back() }}
      />
    );
  }

  const vetement = vetementQuery.data;
  if (!vetement) {
    return (
      <EcranErreur
        titre="Vêtement introuvable"
        description="Cette pièce n’est peut-être plus dans votre dressing."
        actionPrincipale={{ libelle: "Retour au dressing", onPress: () => router.back() }}
        actionSecondaire={{ libelle: "Accueil", onPress: () => router.replace("/") }}
      />
    );
  }

  const derniereFois = vetement.usage.derniere_fois_porte
    ? new Date(vetement.usage.derniere_fois_porte).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
      })
    : "Jamais";

  return (
    <SafeAreaView
      style={[styles.ecran, { backgroundColor: couleurs.fond }]}
      edges={["top"]}
    >
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={[styles.imageZone, { backgroundColor: couleurs.sauge }]}>
          {vetement.photo_url ? (
            <Image
              source={{ uri: vetement.photo_url }}
              contentFit="cover"
              style={styles.image}
            />
          ) : (
            <Text style={{ color: couleurs.texteSecondaire, fontFamily: familles.corps }}>
              Photo du vêtement
            </Text>
          )}
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Retour au dressing"
            style={[styles.boutonRetour, { backgroundColor: couleurs.surface }]}
          >
            <ArrowLeft
              width={22}
              height={22}
              color={couleurs.texte}
              strokeWidth={1.8}
            />
          </Pressable>
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/modifier-vetement/[id]",
                params: { id: String(vetement.id) },
              })
            }
            accessibilityRole="button"
            accessibilityLabel="Modifier ce vêtement"
            style={[styles.boutonModifier, { backgroundColor: couleurs.surface }]}
          >
            <EditPencil
              width={20}
              height={20}
              color={couleurs.texte}
              strokeWidth={1.8}
            />
          </Pressable>
          {vetement.photo_url ? (
            <Text style={[styles.legendePhoto, { color: couleurs.surface }]}>
              Photo du vêtement
            </Text>
          ) : null}
        </View>

        <View style={styles.contenu}>
          <View style={styles.titreLigne}>
            <Text
              numberOfLines={2}
              style={[styles.titre, { color: couleurs.texte, fontFamily: familles.titre }]}
            >
              {vetement.nom}
            </Text>
            {vetement.usage.jamais_porte ? (
              <Text
                style={[
                  styles.badge,
                  {
                    backgroundColor: couleurs.lime,
                    color: couleurs.texte,
                    fontFamily: familles.corpsGras,
                  },
                ]}
              >
                Jamais portée
              </Text>
            ) : null}
          </View>

          <View style={styles.pastilles}>
            {vetement.categorie?.emplacement ? (
              <Text
                style={[styles.pastille, { borderColor: couleurs.bordure, color: couleurs.texte }]}
              >
                {vetement.categorie.emplacement}
              </Text>
            ) : null}
            {vetement.couleur_hex ? (
              <Text
                style={[styles.pastille, { borderColor: couleurs.bordure, color: couleurs.texte }]}
              >
                {vetement.couleur_hex}
              </Text>
            ) : null}
            {vetement.motif ? (
              <Text
                style={[styles.pastille, { borderColor: couleurs.bordure, color: couleurs.texte }]}
              >
                {vetement.motif}
              </Text>
            ) : null}
            <Text style={[styles.pastille, { borderColor: couleurs.bordure, color: couleurs.texte }]}>
              {vetement.temperatures.min} à {vetement.temperatures.max}°
            </Text>
          </View>

          <View style={styles.stats}>
            <View
              style={[
                styles.stat,
                { borderColor: couleurs.bordure, backgroundColor: couleurs.surface },
              ]}
            >
              <Text
                style={[styles.valeurStat, { color: couleurs.texte, fontFamily: familles.corpsGras }]}
              >
                {vetement.usage.nb_ports}
              </Text>
              <Text
                style={[
                  styles.libelleStat,
                  { color: couleurs.texteSecondaire, fontFamily: familles.corps },
                ]}
              >
                {vetement.usage.nb_ports > 1 ? "ports enregistrés" : "port enregistré"}
              </Text>
            </View>
            <View
              style={[
                styles.stat,
                { borderColor: couleurs.bordure, backgroundColor: couleurs.surface },
              ]}
            >
              <Text
                style={[styles.valeurStat, { color: couleurs.texte, fontFamily: familles.corpsGras }]}
              >
                {derniereFois}
              </Text>
              <Text
                style={[
                  styles.libelleStat,
                  { color: couleurs.texteSecondaire, fontFamily: familles.corps },
                ]}
              >
                dernière fois portée
              </Text>
            </View>
          </View>

          <Text
            style={[
              styles.note,
              {
                backgroundColor: couleurs.surface2,
                color: couleurs.texte,
                fontFamily: familles.corps,
              },
            ]}
          >
            Cette pièce sera conservée dans la tenue proposée, même si la météo ne correspond pas à sa plage de température.
          </Text>

          <Pressable
            onPress={() =>
              router.push({
                pathname: "/generation/[vetementId]",
                params: { vetementId: String(vetement.id) },
              })
            }
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.boutonPrincipal,
              { backgroundColor: couleurs.boutonFond },
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text
              style={[
                styles.texteBouton,
                { color: couleurs.boutonTexte, fontFamily: familles.corpsGras },
              ]}
            >
              La porter aujourd’hui
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
