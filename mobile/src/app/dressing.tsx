import { useQuery } from '@tanstack/react-query';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '@/services/api';

/** Forme d'une catégorie telle que l'API la renvoie. */
type Categorie = {
  id: number;
  nom: string;
  emplacement: string;
  couche: number;
  obligatoire: boolean;
  temperatures_defaut: { min: number; max: number };
};

export default function AccueilScreen() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const reponse = await api.get('/categories');
      return reponse.data.data as Categorie[];
    },
  });

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centre}>
        <ActivityIndicator size="large" color="#574B60" />
        <Text style={styles.discret}>Chargement des catégories…</Text>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={styles.centre}>
        <Text style={styles.erreur}>API injoignable</Text>
        <Text style={styles.discret}>{(error as Error).message}</Text>
        <Text style={styles.discret}>Vérifiez que php artisan serve tourne bien.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.conteneur} edges={['top']}>
      <Text style={styles.titre}>Catégories</Text>
      <Text style={styles.sousTitre}>{data?.length ?? 0} enregistrées</Text>

      <FlatList
        data={data}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.liste}
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <View style={styles.ligne}>
              <Text style={styles.nom}>{item.nom}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeTexte}>{item.emplacement}</Text>
              </View>
            </View>
            <Text style={styles.detail}>
              {item.temperatures_defaut.min}°C à {item.temperatures_defaut.max}°C
              {item.obligatoire ? '  ·  obligatoire' : ''}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

/* Couleurs issues de votre charte graphique DripStudio */
const styles = StyleSheet.create({
  conteneur: { flex: 1, backgroundColor: '#EAF0CE' },
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EAF0CE',
    padding: 24,
    gap: 8,
  },
  titre: {
    fontSize: 28,
    fontWeight: '700',
    color: '#3F334D',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  sousTitre: {
    fontSize: 14,
    color: '#7D8491',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  liste: { paddingHorizontal: 20, paddingBottom: 100, gap: 10 },
  carte: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, gap: 6 },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nom: { fontSize: 16, fontWeight: '600', color: '#3F334D', flexShrink: 1 },
  badge: {
    backgroundColor: '#574B60',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeTexte: { color: '#FFFFFF', fontSize: 11, fontWeight: '600' },
  detail: { fontSize: 13, color: '#7D8491' },
  erreur: { fontSize: 18, fontWeight: '700', color: '#574B60' },
  discret: { fontSize: 13, color: '#7D8491', textAlign: 'center' },
});