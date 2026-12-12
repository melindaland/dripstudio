import { Image } from 'expo-image';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/useTheme';
import { useDressing } from "@/features/dressing/hooks/useDressing";
import { badgeUsage } from "@/features/dressing/utils/badgeUsage";
import type { Filtre } from "@/types/dressing";
import { styles } from "./styles/dressing.styles";

const FILTRES: { id: Filtre; titre: string }[] = [
  { id: 'tous', titre: 'Tous' },
  { id: 'haut', titre: 'Hauts' },
  { id: 'bas', titre: 'Bas' },
  { id: 'oubliees', titre: 'Oubliées' },
];

export default function Dressing() {
  const { couleurs, familles } = useTheme();
  const {
    filtre,
    setFiltre,
    recherche,
    setRecherche,
    vetementsQuery,
    vetementsFiltres,
  } = useDressing();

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

