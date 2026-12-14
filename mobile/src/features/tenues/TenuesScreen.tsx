/** Grille des tenues enregistrees, avec le filtre favoris */

import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CarteTenue } from "@/components/tenue/CarteTenue";
import { EnteteTenues } from "@/features/tenues/components/EnteteTenues";
import { EtatTenues } from "@/features/tenues/components/EtatTenues";
import { useTenues } from "@/features/tenues/hooks/useTenues";
import { useTheme } from "@/theme/useTheme";
import { styles } from "./styles/tenues.styles";

export default function TenuesScreen() {
  const { couleurs } = useTheme();
  const { favorisSeulement, setFavorisSeulement, tenuesQuery } = useTenues();

  if (tenuesQuery.isLoading) {
    return <EtatTenues mode="chargement" />;
  }

  if (tenuesQuery.isError) {
    return (
      <EtatTenues
        mode="erreur"
        onReessayer={() => {
          void tenuesQuery.refetch();
        }}
      />
    );
  }

  const tenues = tenuesQuery.data ?? [];

  return (
    <SafeAreaView
      style={[styles.ecran, { backgroundColor: couleurs.fond }]}
      edges={["top"]}
    >
      <FlatList
        data={tenues}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.ligne}
        contentContainerStyle={styles.contenu}
        ListHeaderComponent={
          <EnteteTenues
            nombreTenues={tenues.length}
            favorisSeulement={favorisSeulement}
            onChangeFiltre={setFavorisSeulement}
          />
        }
        ListEmptyComponent={
          <EtatTenues mode="vide" favorisSeulement={favorisSeulement} />
        }
        renderItem={({ item }) => <CarteTenue tenue={item} variante="grille" />}
      />
    </SafeAreaView>
  );
}
