import { useQuery } from '@tanstack/react-query';
import LooksEnregistres from '@/features/accueil/components/LooksEnregistres';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';

import { api } from '@/services/api';
import { useTheme } from '@/theme/useTheme';

type Filtre = 'tous' | 'haut' | 'bas' | 'oubliees';

type Vetement = {
  id: number;
  nom: string;
  couleur_hex: string | null;
  motif: string | null;
  photo_url: string | null;
  categorie: {
    nom: string;
    emplacement: string;
  } | null;
  usage: {
    nb_ports: number;
    derniere_fois_porte: string | null;
    jamais_porte: boolean;
  };
};

const FILTRES: { id: Filtre; titre: string }[] = [
  { id: 'tous', titre: 'Tous' },
  { id: 'haut', titre: 'Hauts' },
  { id: 'bas', titre: 'Bas' },
  { id: 'oubliees', titre: 'Oubliées' },
];

function badgeUsage(vetement: Vetement): string {
  if (vetement.usage.jamais_porte) return 'Jamais portée';

  const date = vetement.usage.derniere_fois_porte;
  if (!date) return `${vetement.usage.nb_ports} port(s)`;

  const derniereFois = new Date(date);
  const maintenant = new Date();
  const mois =
    (maintenant.getFullYear() - derniereFois.getFullYear()) * 12 +
    maintenant.getMonth() -
    derniereFois.getMonth();

  return mois > 0 ? `${mois} mois` : 'Ce mois-ci';
}

export default function Dressing() {
  const { couleurs, familles } = useTheme();
  const [filtre, setFiltre] = useState<Filtre>('tous');
  const [recherche, setRecherche] = useState('');

  const vetementsQuery = useQuery({
    queryKey: ['vetements', filtre],
    queryFn: async () => {
      const params: Record<string, string | number> = {};

      if (filtre === 'haut' || filtre === 'bas') {
        params.emplacement = filtre;
      } else if (filtre === 'oubliees') {
        params.oubliees = 1;
      }

      const reponse = await api.get('/vetements', { params });
      return reponse.data.data as Vetement[];
    },
  });

  const vetementsFiltres = (vetementsQuery.data ?? []).filter((vetement) => {
    const terme = recherche.trim().toLocaleLowerCase('fr');
    if (!terme) return true;

    return (
      vetement.nom.toLocaleLowerCase('fr').includes(terme) ||
      vetement.categorie?.nom.toLocaleLowerCase('fr').includes(terme)
    );
  });

  if (vetementsQuery.isLoading) {
    return (
      <SafeAreaView
        style={[styles.centre, { backgroundColor: couleurs.fond }]}
        edges={['top']}>
        <ActivityIndicator color={couleurs.lien} />
        <Text style={{ color: couleurs.texteSecondaire, fontFamily: familles.corps }}>
          Chargement du dressing…
        </Text>
      </SafeAreaView>
    );
  }

  if (vetementsQuery.isError) {
    return (
      <SafeAreaView
        style={[styles.centre, { backgroundColor: couleurs.fond }]}
        edges={['top']}>
        <Text style={{ color: couleurs.texte, fontFamily: familles.titre, fontSize: 22 }}>
          Dressing indisponible
        </Text>
        <Text style={{ color: couleurs.texteSecondaire, fontFamily: familles.corps }}>
          Vérifiez que l’API est démarrée et que l’adresse réseau est correcte.
        </Text>
        <Pressable onPress={() => vetementsQuery.refetch()}>
          <Text style={{ color: couleurs.lien, fontFamily: familles.corpsGras }}>
            Réessayer
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.ecran, { backgroundColor: couleurs.fond }]}
      edges={['top']}>
      <FlatList
        key="grille-dressing"
        data={vetementsFiltres}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.ligneGrille}
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.entete}>
            <View style={styles.titreLigne}>
              <View>
                <Text
                  style={[
                    styles.titre,
                    { color: couleurs.texte, fontFamily: familles.titre },
                  ]}>
                  Dressing
                </Text>
                <Text
                  style={[
                    styles.sousTitre,
                    { color: couleurs.texteSecondaire, fontFamily: familles.corps },
                  ]}>
                  {vetementsFiltres.length} pièce(s)
                </Text>
              </View>

              <Pressable
                onPress={() => router.navigate('/ajouter')}
                accessibilityRole="button"
                accessibilityLabel="Ajouter un vêtement"
                style={[styles.boutonAjouter, { backgroundColor: couleurs.texte }]}>
                <Text style={[styles.plus, { color: couleurs.lime }]}>＋</Text>
              </Pressable>
            </View>

            <TextInput
              value={recherche}
              onChangeText={setRecherche}
              placeholder="Rechercher une pièce"
              placeholderTextColor={couleurs.texteSecondaire}
              style={[
                styles.recherche,
                {
                  backgroundColor: couleurs.surface,
                  borderColor: couleurs.bordure,
                  color: couleurs.texte,
                  fontFamily: familles.corps,
                },
              ]}
              accessibilityLabel="Rechercher dans le dressing"
              returnKeyType="search"
            />

            <View style={styles.filtres}>
              {FILTRES.map((option) => {
                const actif = filtre === option.id;

                return (
                  <Pressable
                    key={option.id}
                    onPress={() => setFiltre(option.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: actif }}
                    style={[
                      styles.filtre,
                      {
                        backgroundColor: actif ? couleurs.texte : couleurs.surface,
                        borderColor: couleurs.bordure,
                      },
                    ]}>
                    <Text
                      style={{
                        color: actif ? couleurs.fond : couleurs.texteSecondaire,
                        fontFamily: actif ? familles.corpsGras : familles.corps,
                        fontSize: 13,
                      }}>
                      {option.titre}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.vide}>
            <Text
              style={{
                color: couleurs.texte,
                fontFamily: familles.titre,
                fontSize: 20,
                textAlign: 'center',
              }}>
              {recherche ? 'Aucun résultat' : 'Votre dressing est vide'}
            </Text>
            <Text
              style={{
                color: couleurs.texteSecondaire,
                fontFamily: familles.corps,
                fontSize: 14,
                textAlign: 'center',
                lineHeight: 21,
              }}>
              {recherche
                ? 'Essayez un autre nom ou une autre catégorie.'
                : 'Ajoutez une première pièce pour composer vos looks.'}
            </Text>
            {!recherche && (
              <Pressable
                onPress={() => router.navigate('/ajouter')}
                style={[styles.boutonPrincipal, { backgroundColor: couleurs.texte }]}>
                <Text style={{ color: couleurs.fond, fontFamily: familles.corpsGras }}>
                  Ajouter un vêtement
                </Text>
              </Pressable>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.carte, { backgroundColor: couleurs.surface }]}>
            <View style={[styles.zonePhoto, { backgroundColor: couleurs.sauge }]}>
              {item.photo_url ? (
                <Image
                  source={{ uri: item.photo_url }}
                  contentFit="cover"
                  style={styles.photo}
                />
              ) : (
                <Text
                  style={{
                    color: couleurs.texteSecondaire,
                    fontFamily: familles.corps,
                  }}>
                  Photo
                </Text>
              )}
            </View>

            <Text
              numberOfLines={1}
              style={{
                color: couleurs.texte,
                fontFamily: familles.corpsGras,
                fontSize: 14,
              }}>
              {item.nom}
            </Text>

            <Text
              numberOfLines={1}
              style={{
                color: couleurs.texteSecondaire,
                fontFamily: familles.corps,
                fontSize: 12,
              }}>
              {item.categorie?.nom ?? 'Catégorie inconnue'}
              {item.couleur_hex ? ` · ${item.couleur_hex}` : ''}
            </Text>

            <Text
              style={[
                styles.badge,
                {
                  backgroundColor: item.usage.jamais_porte
                    ? couleurs.lime
                    : couleurs.surface2,
                  color: couleurs.texte,
                  fontFamily: familles.corpsGras,
                },
              ]}>
              {badgeUsage(item)}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1 },
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  contenu: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24, gap: 14 },
  entete: { gap: 16, marginBottom: 18 },
  titreLigne: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titre: { fontSize: 28, letterSpacing: -0.5 },
  sousTitre: { fontSize: 13, marginTop: 4 },
  boutonAjouter: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plus: { fontSize: 28, lineHeight: 32 },
  recherche: {
    height: 46,
    borderWidth: 1,
    borderRadius: 23,
    paddingHorizontal: 16,
    fontSize: 14,
  },
  filtres: { flexDirection: 'row', gap: 8 },
  filtre: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  ligneGrille: { gap: 12, marginBottom: 16 },
  carte: { flex: 1, borderRadius: 18, padding: 9, gap: 6 },
  zonePhoto: {
    aspectRatio: 0.9,
    borderRadius: 14,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  photo: { width: '100%', height: '100%' },
  badge: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
    fontSize: 11,
  },
  vide: { alignItems: 'center', paddingHorizontal: 24, paddingTop: 64, gap: 12 },
  boutonPrincipal: {
    minHeight: 46,
    borderRadius: 23,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
});