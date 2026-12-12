import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { User } from 'iconoir-react-native';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '@/services/api';
import { useTheme } from '@/theme/useTheme';

type Profil = {
  pseudo: string | null;
  ville_defaut: string | null;
  latitude: string | number | null;
  longitude: string | number | null;
};

type Meteo = {
  temperature: number;
  ressenti: number;
  vent: number;
  pluie_probabilite: number;
  description: string;
  code: number;
  ville: string;
  latitude?: number;
  longitude?: number;
};

type Vetement = {
  id: number;
  nom: string;
  photo_url: string | null;
  usage: {
    nb_ports: number;
    derniere_fois_porte: string | null;
    jamais_porte: boolean;
  };
  categorie: {
    nom: string;
    emplacement: string;
  } | null;
};

type Proposition = {
  pieces: Vetement[];
  contexte: {
    temperature: number;
    description: string;
  };
};

function messageErreur(erreur: unknown, secours: string): string {
  const reponse = erreur as { response?: { data?: { message?: string } } };
  return reponse.response?.data?.message ?? secours;
}

export default function Accueil() {
  const { couleurs, familles, sombreActif } = useTheme();
  const queryClient = useQueryClient();

  const profilQuery = useQuery({
    queryKey: ['profil'],
    queryFn: async () => (await api.get('/profil')).data.data as Profil,
  });

  const profil = profilQuery.data;

  const meteoQuery = useQuery({
    queryKey: ['meteo', 'accueil', profil?.latitude, profil?.longitude],
    enabled: profil !== undefined,
    queryFn: async () => {
      let coordonnees:
        | { latitude: number; longitude: number }
        | undefined;

      if (profil?.latitude != null && profil.longitude != null) {
        coordonnees = {
          latitude: Number(profil.latitude),
          longitude: Number(profil.longitude),
        };
      }

      let ville = profil?.ville_defaut || 'Ma position';

      try {
        const permission =
          await Location.requestForegroundPermissionsAsync();

        if (permission.granted) {
          const position = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });

          coordonnees = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          ville = 'Ma position';

          try {
            const lieux = await Location.reverseGeocodeAsync(coordonnees);
            const lieu = lieux[0];
            ville =
              lieu?.city ||
              lieu?.subregion ||
              lieu?.region ||
              'Ma position';
          } catch {
            // La météo peut fonctionner même si le nom de ville est indisponible.
          }

          await api
            .patch('/profil', {
              ...coordonnees,
              ville_defaut: ville,
            })
            .catch(() => undefined);
        }
      } catch {
        // Si la permission ou le GPS échoue, on garde la position du profil.
      }

      const reponse = await api.get('/meteo', {
        params: coordonnees,
      });

      return {
        ...(reponse.data.data as Omit<Meteo, 'ville'>),
        ville,
        ...coordonnees,
      } as Meteo;
    },
  });

  const oublieesQuery = useQuery({
    queryKey: ['vetements', 'oubliees-accueil'],
    queryFn: async () =>
      (await api.get('/vetements', {
        params: { oubliees: 1, limit: 3 },
      })).data.data as Vetement[],
  });

  const generation = useMutation({
    mutationFn: async () => {
      const meteo = meteoQuery.data;
      const coordonnees = meteo?.latitude != null && meteo.longitude != null
        ? { latitude: meteo.latitude, longitude: meteo.longitude }
        : {};

      const reponse = await api.post('/tenues/generer', coordonnees);
      return reponse.data.data as Proposition;
    },
    onError: (erreur) => {
      Alert.alert(
        'Impossible de générer un look',
        messageErreur(erreur, 'Vérifiez votre connexion et votre dressing.'),
      );
    },
  });

  const enregistrement = useMutation({
    mutationFn: async (proposition: Proposition) => {
      const reponse = await api.post('/tenues', {
        vetement_ids: proposition.pieces.map((piece) => piece.id),
        temperature: proposition.contexte.temperature,
        description_meteo: proposition.contexte.description,
      });

      return reponse.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenues'] });
      Alert.alert('Look enregistré', 'Vous le retrouverez dans vos favoris.');
    },
    onError: (erreur) => {
      Alert.alert(
        'Enregistrement impossible',
        messageErreur(erreur, 'Réessayez dans un instant.'),
      );
    },
  });

  const date = new Date()
    .toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    })
    .toUpperCase();

  const meteo = meteoQuery.data;
  const proposition = generation.data;
  const fondMeteo = sombreActif ? couleurs.surface : couleurs.texte;
  const texteMeteo = sombreActif ? couleurs.texte : couleurs.fond;

  return (
    <SafeAreaView
      style={[styles.ecran, { backgroundColor: couleurs.fond }]}
      edges={['top']}>
      <ScrollView contentContainerStyle={styles.contenu}>
        <View style={styles.entete}>
          <View style={styles.enteteTexte}>
            <Text style={[styles.date, { color: couleurs.texteSecondaire }]}>
              {date}
            </Text>
            <Text
              style={[
                styles.bonjour,
                { color: couleurs.texte, fontFamily: familles.titre },
              ]}>
              Bonjour{profil?.pseudo ? ` ${profil.pseudo}` : ''}
            </Text>
          </View>

          <Pressable
            onPress={() => router.navigate('/profil')}
            accessibilityRole="button"
            accessibilityLabel="Ouvrir le profil"
            style={[
              styles.boutonProfil,
              { backgroundColor: couleurs.surface2 },
            ]}>
            <User width={21} height={21} color={couleurs.texte} />
          </Pressable>
        </View>

        <View style={[styles.carteMeteo, { backgroundColor: fondMeteo }]}>
          {meteoQuery.isLoading ? (
            <View style={styles.etatMeteo}>
              <ActivityIndicator color={couleurs.lime} />
              <Text style={[styles.texteMeteo, { color: texteMeteo }]}>
                Récupération de la météo…
              </Text>
            </View>
          ) : meteoQuery.isError ? (
            <View style={styles.etatMeteo}>
              <Text style={[styles.texteMeteo, { color: texteMeteo }]}>
                Météo indisponible. Vérifiez la localisation dans votre profil.
              </Text>
            </View>
          ) : meteo ? (
            <>
              <View style={styles.ligneMeteo}>
                <View style={styles.villeZone}>
                  <Text style={[styles.iconeMeteo, { color: couleurs.lime }]}>
                    {meteo.code === 0 || meteo.code === 1 ? '☀' : '☁'}
                  </Text>
                  <View>
                    <Text
                      style={[
                        styles.ville,
                        { color: texteMeteo, fontFamily: familles.corpsGras },
                      ]}>
                      {meteo.ville}
                    </Text>
                    <Text
                      style={[
                        styles.texteMeteo,
                        { color: couleurs.texteSecondaire },
                      ]}>
                      {meteo.description}
                    </Text>
                  </View>
                </View>

                <Text
                  style={[
                    styles.temperature,
                    { color: texteMeteo, fontFamily: familles.corpsTresGras },
                  ]}>
                  {Math.round(meteo.temperature)}°
                </Text>
              </View>

              <View
                style={[
                  styles.detailsMeteo,
                  { borderTopColor: couleurs.bordure },
                ]}>
                <Text style={[styles.detailMeteo, { color: texteMeteo }]}>
                  Ressenti {Math.round(meteo.ressenti)}°
                </Text>
                <Text style={[styles.detailMeteo, { color: texteMeteo }]}>
                  Vent {meteo.vent} km/h
                </Text>
                <Text style={[styles.detailMeteo, { color: texteMeteo }]}>
                  Pluie {meteo.pluie_probabilite} %
                </Text>
              </View>
            </>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text
            style={[
              styles.titreSection,
              { color: couleurs.texte, fontFamily: familles.titre },
            ]}>
            Votre look du jour
          </Text>

          <View style={[styles.carteLook, { backgroundColor: couleurs.sauge }]}>
            <View style={styles.contenuLook}>
              {proposition ? (
                <>
                  <Text
                    style={[
                      styles.descriptionLook,
                      { color: couleurs.texte },
                    ]}>
                    {proposition.contexte.description}. Look adapté à{' '}
                    {Math.round(proposition.contexte.temperature)}°.
                  </Text>

                  <View style={styles.apercuPieces}>
                    {proposition.pieces.slice(0, 3).map((piece) => (
                      <View
                        key={piece.id}
                        style={[
                          styles.apercuPiece,
                          { backgroundColor: couleurs.surface },
                        ]}>
                        {piece.photo_url ? (
                          <Image
                            source={{ uri: piece.photo_url }}
                            contentFit="cover"
                            style={styles.imageApercu}
                          />
                        ) : (
                          <Text style={styles.texteApercu}>{piece.nom}</Text>
                        )}
                      </View>
                    ))}
                  </View>

                  <View style={styles.actionsLook}>
                    <Pressable
                      onPress={() => {
                        enregistrement.reset();
                        generation.mutate();
                      }}
                      disabled={generation.isPending}
                      style={[
                        styles.boutonLookSecondaire,
                        { borderColor: couleurs.texte },
                      ]}>
                      <Text
                        style={[
                          styles.texteBoutonSecondaire,
                          { color: couleurs.texte },
                        ]}>
                        Régénérer
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => enregistrement.mutate(proposition)}
                      disabled={
                        enregistrement.isPending || enregistrement.isSuccess
                      }
                      style={[
                        styles.boutonLook,
                        { backgroundColor: couleurs.texte },
                      ]}>
                      <Text
                        style={[
                          styles.texteBouton,
                          { color: couleurs.fond },
                        ]}>
                        {enregistrement.isPending
                          ? 'Enregistrement…'
                          : enregistrement.isSuccess
                            ? 'Look enregistré'
                            : 'Enregistrer'}
                      </Text>
                    </Pressable>
                  </View>
                </>
              ) : (
                <>
                  <Text
                    style={[
                      styles.descriptionLook,
                      { color: couleurs.texte },
                    ]}>
                    Générez une tenue avec les pièces de votre dressing,
                    adaptée à la météo du jour.
                  </Text>

                  <Pressable
                    onPress={() => generation.mutate()}
                    disabled={generation.isPending || !meteo}
                    style={[
                      styles.boutonLook,
                      { backgroundColor: couleurs.texte },
                    ]}>
                    {generation.isPending ? (
                      <ActivityIndicator color={couleurs.lime} />
                    ) : (
                      <Text
                        style={[
                          styles.texteBouton,
                          { color: couleurs.fond },
                        ]}>
                        Générer  →
                      </Text>
                    )}
                  </Pressable>
                </>
              )}
            </View>

            {!proposition && (
              <View
                style={[
                  styles.apercuVide,
                  { backgroundColor: couleurs.surface2 },
                ]}>
                <Text style={[styles.texteApercu, { color: couleurs.texte }]}>
                  Aperçu
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.titreLigne}>
            <Text
              style={[
                styles.titreSection,
                { color: couleurs.texte, fontFamily: familles.titre },
              ]}>
              Pièces oubliées
            </Text>
            <Pressable onPress={() => router.navigate('/dressing')}>
              <Text
                style={[
                  styles.lien,
                  { color: couleurs.lien, fontFamily: familles.corpsGras },
                ]}>
                Tout voir
              </Text>
            </Pressable>
          </View>

          {oublieesQuery.isLoading ? (
            <ActivityIndicator color={couleurs.lien} />
          ) : oublieesQuery.isError ? (
            <Text
              style={[
                styles.texteSecondaire,
                { color: couleurs.texteSecondaire },
              ]}>
              Impossible de charger les pièces oubliées.
            </Text>
          ) : oublieesQuery.data?.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.listeOubliees}>
                {oublieesQuery.data.map((piece) => (
                  <View key={piece.id} style={styles.cartePiece}>
                    <View
                      style={[
                        styles.photoPiece,
                        { backgroundColor: couleurs.sauge },
                      ]}>
                      {piece.photo_url ? (
                        <Image
                          source={{ uri: piece.photo_url }}
                          contentFit="cover"
                          style={styles.imagePiece}
                        />
                      ) : (
                        <Text
                          style={[
                            styles.texteApercu,
                            { color: couleurs.texteSecondaire },
                          ]}>
                          Photo
                        </Text>
                      )}
                    </View>

                    <Text
                      numberOfLines={1}
                      style={[
                        styles.nomPiece,
                        {
                          color: couleurs.texte,
                          fontFamily: familles.corpsGras,
                        },
                      ]}>
                      {piece.nom}
                    </Text>

                    <Text
                      style={[
                        styles.badge,
                        {
                          backgroundColor: piece.usage.jamais_porte
                            ? couleurs.lime
                            : couleurs.surface,
                          color: couleurs.texte,
                        },
                      ]}>
                      {piece.usage.jamais_porte
                        ? 'Jamais portée'
                        : `${piece.usage.nb_ports} port(s)`}
                    </Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          ) : (
            <Text
              style={[
                styles.texteSecondaire,
                { color: couleurs.texteSecondaire },
              ]}>
              Ajoutez des vêtements pour commencer votre dressing.
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1 },
  contenu: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24, gap: 20 },
  entete: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  enteteTexte: { flex: 1, gap: 4 },
  date: { fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  bonjour: { fontSize: 28, letterSpacing: -0.5 },
  boutonProfil: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  carteMeteo: { borderRadius: 24, padding: 18, gap: 14 },
  etatMeteo: { minHeight: 72, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  ligneMeteo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  villeZone: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconeMeteo: { fontSize: 27 },
  ville: { fontSize: 18 },
  texteMeteo: { fontSize: 14 },
  temperature: { fontSize: 32 },
  detailsMeteo: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12, flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  detailMeteo: { fontSize: 12 },
  section: { gap: 12 },
  titreSection: { fontSize: 21, letterSpacing: -0.3 },
  carteLook: { minHeight: 220, borderRadius: 24, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 12 },
  contenuLook: { flex: 1, gap: 14 },
  descriptionLook: { fontSize: 15, lineHeight: 22 },
  apercuVide: { width: 112, height: 176, borderRadius: 20, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 12 },
  texteApercu: { fontSize: 12 },
  boutonLook: { minHeight: 46, paddingHorizontal: 18, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  texteBouton: { fontSize: 14, fontWeight: '700' },
  actionsLook: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  boutonLookSecondaire: { minHeight: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  texteBoutonSecondaire: { fontSize: 13, fontWeight: '600' },
  apercuPieces: { flexDirection: 'row', gap: 8 },
  apercuPiece: { width: 56, height: 64, borderRadius: 12, overflow: 'hidden' },
  imageApercu: { width: '100%', height: '100%' },
  listeOubliees: { flexDirection: 'row', gap: 12, paddingRight: 20 },
  cartePiece: { width: 120, gap: 6 },
  photoPiece: { width: 120, height: 120, borderRadius: 20, overflow: 'hidden', alignItems: 'flex-start', justifyContent: 'flex-end', padding: 8 },
  imagePiece: { width: '100%', height: '100%', position: 'absolute' },
  nomPiece: { fontSize: 14 },
  badge: { alignSelf: 'flex-start', overflow: 'hidden', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, fontSize: 11, fontWeight: '600' },
  titreLigne: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  lien: { fontSize: 14 },
  texteSecondaire: { fontSize: 14 },
});