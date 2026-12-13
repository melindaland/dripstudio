import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft } from "iconoir-react-native";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PropositionGeneree } from "@/features/tenues/components/PropositionGeneree";
import { useGenerationVetement } from "@/features/tenues/hooks/useGenerationVetement";
import { useTheme } from "@/theme/useTheme";
import { styles } from "./styles/generation-vetement.styles";

export default function GenerationVetementScreen() {
  const { vetementId } = useLocalSearchParams<{ vetementId: string }>();
  const { couleurs, familles } = useTheme();
  const {
    propositionQuery,
    enregistrerMutation,
    porterMutation,
    tenueEnregistree,
    porteeAujourdHui,
    autreIdee,
    messageGeneration,
  } = useGenerationVetement(vetementId);

  return (
    <SafeAreaView style={[styles.ecran, { backgroundColor: couleurs.fond }]} edges={["top"]}>
      <View style={styles.entete}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Retour au vêtement"
          style={[styles.boutonRetour, { backgroundColor: couleurs.surface2 }]}
        >
          <ArrowLeft
            width={22}
            height={22}
            color={couleurs.texte}
            strokeWidth={1.8}
          />
        </Pressable>
        <Text style={[styles.titre, { color: couleurs.texte, fontFamily: familles.titre }]}>
          Look du jour
        </Text>
        <View style={styles.espaceEntete} />
      </View>

      <ScrollView contentContainerStyle={styles.contenu}>
        {propositionQuery.isPending ? (
          <View style={[styles.zoneLook, { backgroundColor: couleurs.sauge }, styles.chargement]}>
            <ActivityIndicator size="large" color={couleurs.lien} />
            <Text style={[styles.texteChargement, { color: couleurs.texte, fontFamily: familles.titre }]}>
              Je compose votre tenue…
            </Text>
            <Text style={{ color: couleurs.texteSecondaire, fontFamily: familles.corps, textAlign: "center" }}>
              Je garde la pièce que vous avez choisie et j’adapte le reste à la météo.
            </Text>
          </View>
        ) : null}

        {propositionQuery.isError ? (
          <View style={styles.erreur}>
            <Text style={{ color: couleurs.texte, fontFamily: familles.corps, textAlign: "center" }}>
              {messageGeneration}
            </Text>
            <Pressable
              onPress={() => void propositionQuery.refetch()}
              accessibilityRole="button"
              style={[styles.bouton, { backgroundColor: couleurs.boutonFond }]}
            >
              <Text style={{ color: couleurs.boutonTexte, fontFamily: familles.corpsGras }}>
                Réessayer
              </Text>
            </Pressable>
          </View>
        ) : null}

        {propositionQuery.data ? (
          <PropositionGeneree
            proposition={propositionQuery.data}
            vetementForceId={Number(vetementId)}
            enregistrementEnCours={enregistrerMutation.isPending}
            tenueEnregistree={tenueEnregistree}
            portEnCours={porterMutation.isPending}
            porteeAujourdHui={porteeAujourdHui}
            onEnregistrer={() => enregistrerMutation.mutate(propositionQuery.data!)}
            onPorter={() => porterMutation.mutate(propositionQuery.data!)}
            onAutreIdee={autreIdee}
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
