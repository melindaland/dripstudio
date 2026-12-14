/** Ecran d'accueil : meteo, look du jour, pieces oubliees et looks enregistres */

import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { EnteteEncre } from "@/components/ui/EnteteEncre";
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
  const { profil, meteoQuery, oublieesQuery, lookQuery, erreurLook } =
    useAccueil();

  const date = new Date()
    .toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    })
    .toUpperCase();

  const meteo = meteoQuery.data;

  return (
    <SafeAreaView
      style={[styles.ecran, { backgroundColor: couleurs.fond }]}
      edges={["top"]}
    >
      <ScrollView contentContainerStyle={styles.contenu}>
        {/* Le bloc defile avec le contenu, il est donc dans le ScrollView */}
        <EnteteEncre>
          <EnteteAccueil date={date} pseudo={profil?.pseudo} />
          <CarteMeteo
            meteo={meteo}
            chargement={meteoQuery.isLoading}
            erreur={meteoQuery.isError}
            onReessayer={() => void meteoQuery.refetch()}
          />
        </EnteteEncre>

        <View style={styles.corps}>
          <LookDuJour
            look={lookQuery.data}
            erreur={erreurLook}
            onReessayer={() => void lookQuery.refetch()}
          />
          <PiecesOubliees
            pieces={oublieesQuery.data ?? []}
            chargement={oublieesQuery.isLoading}
            erreur={oublieesQuery.isError}
            onReessayer={() => void oublieesQuery.refetch()}
          />
          <LooksEnregistres />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
