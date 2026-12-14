/** Ecran du dressing : grille des vetements, recherche et filtres */

import { useMemo } from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CarteVetement } from "@/features/dressing/components/CarteVetement";
import { EnteteDressing } from "@/features/dressing/components/EnteteDressing";
import { EtatDressing } from "@/features/dressing/components/EtatDressing";
import { useDressing } from "@/features/dressing/hooks/useDressing";
import { useTheme } from "@/theme/useTheme";
import { styles } from "./styles/dressing.styles";

export default function DressingScreen() {
  const { couleurs } = useTheme();
  const {
    filtre,
    setFiltre,
    recherche,
    setRecherche,
    vetementsQuery,
    vetementsFiltres,
  } = useDressing();

  /**
   * Compte pris sur la liste affichee, pour que les deux nombres du sous titre
   * parlent du meme ensemble
   */
  const nombreJamaisPortees = useMemo(
    () => vetementsFiltres.filter((piece) => piece.usage.jamais_porte).length,
    [vetementsFiltres],
  );

  if (vetementsQuery.isLoading) {
    return <EtatDressing mode="chargement" />;
  }

  if (vetementsQuery.isError) {
    return (
      <EtatDressing
        mode="erreur"
        onReessayer={() => {
          void vetementsQuery.refetch();
        }}
      />
    );
  }

  return (
    <SafeAreaView
      style={[styles.ecran, { backgroundColor: couleurs.fond }]}
      edges={["top"]}
    >
      <FlatList
        key="grille-dressing"
        data={vetementsFiltres}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.ligneGrille}
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <EnteteDressing
            filtre={filtre}
            nombrePieces={vetementsFiltres.length}
            nombreJamaisPortees={nombreJamaisPortees}
            recherche={recherche}
            onChangeFiltre={setFiltre}
            onChangeRecherche={setRecherche}
          />
        }
        ListEmptyComponent={
          <EtatDressing mode="vide" recherche={recherche} filtre={filtre} />
        }
        renderItem={({ item }) => <CarteVetement vetement={item} />}
      />
    </SafeAreaView>
  );
}
