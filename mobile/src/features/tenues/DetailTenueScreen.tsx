/** Fiche d'une tenue : collage, conseil, port et suppression */

import { isAxiosError } from "axios";
import { useLocalSearchParams } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BlocConseil } from "@/components/ui/BlocConseil";
import { Bouton } from "@/components/ui/Bouton";
import { ApercuTenue } from "@/features/tenues/components/ApercuTenue";
import { EnteteDetailTenue } from "@/features/tenues/components/EnteteDetailTenue";
import { EtatDetailTenue } from "@/features/tenues/components/EtatDetailTenue";
import { useDetailTenue } from "@/features/tenues/hooks/useDetailTenue";
import { useMargeBas } from "@/theme/useCompact";
import { useTheme } from "@/theme/useTheme";
import type { Tenue } from "@/types/tenues";
import { styles } from "./styles/detail-tenue.styles";

function resume(tenue: Tenue): string | null {
  const morceaux: string[] = [];

  if (tenue.enregistree_le) {
    const date = new Date(tenue.enregistree_le).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
    });
    morceaux.push(`Enregistrée le ${date}`);
  }

  // Rien quand la tenue n a jamais ete portee : l information est inutile
  if (tenue.nb_ports) {
    morceaux.push(`portée ${tenue.nb_ports} fois`);
  }

  return morceaux.length > 0 ? morceaux.join(" · ") : null;
}

/** Bloc conseil : met en avant les pieces qui sortent rarement */
function conseil(tenue: Tenue): string {
  const total = tenue.pieces.length;
  const jamais = tenue.pieces.filter(
    (piece) => piece.usage?.jamais_porte,
  ).length;
  const debut = `${total} pièce${total > 1 ? "s" : ""} déjà dans votre dressing.`;

  if (jamais === 0) {
    return debut;
  }

  return `${debut} ${jamais} n’${jamais > 1 ? "avaient" : "avait"} encore jamais été portée${jamais > 1 ? "s" : ""}.`;
}

export default function DetailTenueScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { couleurs, familles } = useTheme();
  const margeBas = useMargeBas();
  const {
    tenueQuery,
    favoriMutation,
    porterMutation,
    suppressionMutation,
    demanderSuppression,
  } = useDetailTenue(id);

  if (tenueQuery.isLoading) {
    return <EtatDetailTenue mode="chargement" />;
  }

  if (tenueQuery.isError) {
    const statut = isAxiosError(tenueQuery.error)
      ? tenueQuery.error.response?.status
      : undefined;
    return statut === 404 ? (
      <EtatDetailTenue mode="introuvable" />
    ) : (
      <EtatDetailTenue
        mode="erreur"
        onReessayer={() => void tenueQuery.refetch()}
      />
    );
  }

  if (!tenueQuery.data) {
    return <EtatDetailTenue mode="introuvable" />;
  }

  const tenue = tenueQuery.data;
  const ligneResume = resume(tenue);

  return (
    <SafeAreaView
      style={[styles.ecran, { backgroundColor: couleurs.fond }]}
      edges={["top"]}
    >
      <EnteteDetailTenue
        titre={tenue.nom || "Tenue enregistrée"}
        estFavori={tenue.est_favori}
        onBasculerFavori={() => favoriMutation.mutate(tenue)}
      />

      <ScrollView contentContainerStyle={[styles.contenu, { paddingBottom: margeBas }]}>
        <ApercuTenue tenue={tenue} />

        <View style={styles.corps}>
          {ligneResume ? (
            <Text
              style={{
                color: couleurs.texteSecondaire,
                fontFamily: familles.corps,
              }}
            >
              {ligneResume}
            </Text>
          ) : null}

          <BlocConseil texte={conseil(tenue)} />

          <Bouton
            libelle="La porter aujourd’hui"
            pleineLargeur
            chargement={porterMutation.isPending}
            onPress={() => porterMutation.mutate()}
          />

          {/* Le favori se bascule avec le coeur de l en-tete, pas avec un bouton */}
          <Bouton
            libelle="Supprimer cette tenue"
            variante="destructif"
            pleineLargeur
            chargement={suppressionMutation.isPending}
            onPress={() => demanderSuppression(tenue.nom || "Tenue enregistrée")}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
