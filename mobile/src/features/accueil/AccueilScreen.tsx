import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import LooksEnregistres from "@/features/accueil/components/LooksEnregistres";
import { CarteMeteo } from "@/features/accueil/components/CarteMeteo";
import { EnteteAccueil } from "@/features/accueil/components/EnteteAccueil";
import { LookDuJour } from "@/features/accueil/components/LookDuJour";
import { PiecesOubliees } from "@/features/accueil/components/PiecesOubliees";
import { useAccueil } from "@/features/accueil/hooks/useAccueil";
import { useTheme } from "@/theme/useTheme";
import { styles } from "./styles/accueil.styles";

export default function Accueil() {
  const { couleurs } = useTheme();
  const { profil, meteoQuery, oublieesQuery, generation, enregistrement } =
    useAccueil();

  const date = new Date()
    .toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    })
    .toUpperCase();

  const meteo = meteoQuery.data;
  const proposition = generation.data;

  return (
    <SafeAreaView
      style={[styles.ecran, { backgroundColor: couleurs.fond }]}
      edges={["top"]}
    >
      <ScrollView contentContainerStyle={styles.contenu}>
        <EnteteAccueil date={date} pseudo={profil?.pseudo} />
        <CarteMeteo
          meteo={meteo}
          chargement={meteoQuery.isLoading}
          erreur={meteoQuery.isError}
          onReessayer={() => void meteoQuery.refetch()}
        />
        <LookDuJour
          proposition={proposition}
          meteoDisponible={Boolean(meteo)}
          generationEnCours={generation.isPending}
          enregistrementEnCours={enregistrement.isPending}
          dejaEnregistre={enregistrement.isSuccess}
          onGenerer={() => generation.mutate()}
          onRegenerer={() => {
            enregistrement.reset();
            generation.mutate();
          }}
          onEnregistrer={(look) => enregistrement.mutate(look)}
        />
        <PiecesOubliees
          pieces={oublieesQuery.data ?? []}
          chargement={oublieesQuery.isLoading}
          erreur={oublieesQuery.isError}
          onReessayer={() => void oublieesQuery.refetch()}
        />
        <LooksEnregistres />
      </ScrollView>
    </SafeAreaView>
  );
}
