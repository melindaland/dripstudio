import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { api } from '@/services/api';

type Categorie = {
  id: number;
  nom: string;
  emplacement: string;
  temperatures_defaut: { min: number; max: number };
};

const OPTIONS_PHOTO: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [3, 4],
  quality: 0.7,
};

/** Palette de couleurs pour le vêtement */
const COULEURS = [
  { nom: 'Noir', hex: '#000000' },
  { nom: 'Blanc', hex: '#FFFFFF' },
  { nom: 'Gris', hex: '#9E9E9E' },
  { nom: 'Beige', hex: '#D7C4A3' },
  { nom: 'Marron', hex: '#6B4A2F' },
  { nom: 'Bleu', hex: '#2F4B7C' },
  { nom: 'Bleu clair', hex: '#7FA8D4' },
  { nom: 'Vert', hex: '#3E6B4F' },
  { nom: 'Rouge', hex: '#A8322D' },
  { nom: 'Rose', hex: '#D98BA6' },
  { nom: 'Jaune', hex: '#E3C14E' },
  { nom: 'Violet', hex: '#574B60' },
];

export default function CaptureScreen() {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [categorieId, setCategorieId] = useState<number | null>(null);
  const [nom, setNom] = useState('');
  const [couleurHex, setCouleurHex] = useState<string | null>(null);
  const [tempMin, setTempMin] = useState('');
  const [tempMax, setTempMax] = useState('');

  const queryClient = useQueryClient();

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get('/categories')).data.data as Categorie[],
  });

  const envoi = useMutation({
    mutationFn: async () => {
      const donnees = new FormData();

      // React Native attend un objet à trois clés pour un fichier.
      donnees.append('photo', {
        uri: photoUri!,
        name: 'vetement.jpg',
        type: 'image/jpeg',
      } as any);

      donnees.append('categorie_id', String(categorieId));
      donnees.append('nom', nom.trim());
      if (couleurHex) donnees.append('couleur_hex', couleurHex);
      donnees.append('temp_min', tempMin);
      donnees.append('temp_max', tempMax);

      const reponse = await api.post('/vetements', donnees, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return reponse.data.data;
    },

    onSuccess: () => {
      // TanStack Query : l'écran dressing se rafraîchira tout seul la prochaine fois
      queryClient.invalidateQueries({ queryKey: ['vetements'] });

      Alert.alert('Enregistré', `${nom} a rejoint votre dressing.`);

      setPhotoUri(null);
      setCategorieId(null);
      setNom('');
      setCouleurHex(null);
      setTempMin('');
      setTempMax('');
    },

    onError: (erreur: any) => {
      // Laravel renvoie un 422 avec un objet "errors" listant chaque champ fautif
      const champs = erreur.response?.data?.errors;
      const detail = champs
        ? Object.values(champs).flat().join('\n')
        : erreur.message;
      Alert.alert('Échec de l’enregistrement', detail);
    },
  });

  async function prendrePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Autorisation refusée', "DripStudio a besoin de l'appareil photo.");
      return;
    }
    const resultat = await ImagePicker.launchCameraAsync(OPTIONS_PHOTO);
    if (!resultat.canceled) setPhotoUri(resultat.assets[0].uri);
  }

  async function choisirDansGalerie() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Autorisation refusée', 'DripStudio a besoin d’accéder à vos photos.');
      return;
    }
    const resultat = await ImagePicker.launchImageLibraryAsync(OPTIONS_PHOTO);
    if (!resultat.canceled) setPhotoUri(resultat.assets[0].uri);
  }

  /** Choisir une catégorie préremplit la plage de température. */
  function choisirCategorie(categorie: Categorie) {
    setCategorieId(categorie.id);
    setTempMin(String(categorie.temperatures_defaut.min));
    setTempMax(String(categorie.temperatures_defaut.max));
  }

  const formulaireComplet =
    photoUri !== null && categorieId !== null && nom.trim().length > 0;

  return (
    <SafeAreaView style={styles.conteneur} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled">

        <Text style={styles.titre}>Ajouter un vêtement</Text>
        <Text style={styles.sousTitre}>Photographiez la pièce sur un fond uni</Text>

        {/* ---------- Photo ---------- */}
        <View style={styles.zonePhoto}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.photo} resizeMode="cover" />
          ) : (
            <Text style={styles.placeholder}>Aucune photo pour l’instant</Text>
          )}
        </View>

        <View style={styles.boutonsPhoto}>
          <Pressable style={styles.boutonPrincipal} onPress={prendrePhoto}>
            <Text style={styles.boutonPrincipalTexte}>Prendre une photo</Text>
          </Pressable>
          <Pressable style={styles.boutonSecondaire} onPress={choisirDansGalerie}>
            <Text style={styles.boutonSecondaireTexte}>Choisir dans la galerie</Text>
          </Pressable>
        </View>

        {/* ---------- Catégorie ---------- */}
        <Text style={styles.label}>Catégorie</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pastilles}>
          {categories?.map((categorie) => {
            const choisie = categorie.id === categorieId;
            return (
              <Pressable
                key={categorie.id}
                onPress={() => choisirCategorie(categorie)}
                style={[styles.pastille, choisie && styles.pastilleActive]}>
                <Text style={[styles.pastilleTexte, choisie && styles.pastilleTexteActive]}>
                  {categorie.nom}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* ---------- Nom ---------- */}
        <Text style={styles.label}>Nom</Text>
        <TextInput
          style={styles.champ}
          value={nom}
          onChangeText={setNom}
          placeholder="T-shirt blanc Uniqlo"
          placeholderTextColor="#C0C5C1"
          maxLength={100}
        />

        {/* ---------- Couleur ---------- */}
        <Text style={styles.label}>Couleur dominante</Text>
        <View style={styles.couleurs}>
          {COULEURS.map((couleur) => (
            <Pressable
              key={couleur.hex}
              onPress={() => setCouleurHex(couleur.hex)}
              style={[
                styles.couleur,
                { backgroundColor: couleur.hex },
                couleurHex === couleur.hex && styles.couleurActive,
              ]}
            />
          ))}
        </View>

        {/* ---------- Températures ---------- */}
        <Text style={styles.label}>Plage de température (°C)</Text>
        <View style={styles.ligneTemp}>
          <View style={styles.champTempZone}>
            <Text style={styles.miniLabel}>Minimum</Text>
            <TextInput
              style={styles.champ}
              value={tempMin}
              onChangeText={setTempMin}
              keyboardType="numbers-and-punctuation"
              placeholder="-5"
              placeholderTextColor="#C0C5C1"
            />
          </View>
          <View style={styles.champTempZone}>
            <Text style={styles.miniLabel}>Maximum</Text>
            <TextInput
              style={styles.champ}
              value={tempMax}
              onChangeText={setTempMax}
              keyboardType="numbers-and-punctuation"
              placeholder="20"
              placeholderTextColor="#C0C5C1"
            />
          </View>
        </View>

        {/* ---------- Envoi vers l'API ---------- */}
        <Pressable
          style={[
            styles.boutonValider,
            (!formulaireComplet || envoi.isPending) && styles.boutonDesactive,
          ]}
          disabled={!formulaireComplet || envoi.isPending}
          onPress={() => envoi.mutate()}>
          <Text style={styles.boutonPrincipalTexte}>
            {envoi.isPending ? 'Envoi en cours…' : 'Enregistrer le vêtement'}
          </Text>
        </Pressable>

        {photoUri && (
          <Pressable onPress={() => setPhotoUri(null)} style={styles.lienZone}>
            <Text style={styles.lien}>Reprendre la photo</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, backgroundColor: '#EAF0CE' },

  // paddingBottom généreux : la barre d'onglets recouvre le bas de l'écran.
  // C'est ce qui rendait « Reprendre la photo » inatteignable.
  contenu: { paddingHorizontal: 20, paddingBottom: 140 },

  titre: { fontSize: 26, fontWeight: '700', color: '#3F334D', paddingTop: 12 },
  sousTitre: { fontSize: 14, color: '#7D8491', marginTop: 4, marginBottom: 16 },

  zonePhoto: {
    height: 260,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: { width: '100%', height: '100%' },
  placeholder: { color: '#C0C5C1', fontSize: 15 },

  boutonsPhoto: { gap: 8, marginTop: 12 },
  boutonPrincipal: {
    backgroundColor: '#3F334D',
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  boutonPrincipalTexte: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  boutonSecondaire: {
    borderWidth: 1.5,
    borderColor: '#574B60',
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
  },
  boutonSecondaireTexte: { color: '#574B60', fontSize: 15, fontWeight: '600' },

  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#3F334D',
    marginTop: 24,
    marginBottom: 8,
  },
  miniLabel: { fontSize: 12, color: '#7D8491', marginBottom: 4 },

  pastilles: { gap: 8, paddingRight: 20 },
  pastille: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  pastilleActive: { backgroundColor: '#3F334D' },
  pastilleTexte: { color: '#574B60', fontSize: 14, fontWeight: '500' },
  pastilleTexteActive: { color: '#FFFFFF' },

  champ: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: '#3F334D',
  },

  couleurs: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  couleur: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#C0C5C1',
  },
  couleurActive: { borderWidth: 3, borderColor: '#3F334D' },

  ligneTemp: { flexDirection: 'row', gap: 12 },
  champTempZone: { flex: 1 },

  boutonValider: {
    backgroundColor: '#574B60',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 28,
  },
  boutonDesactive: { backgroundColor: '#C0C5C1' },

  lienZone: { alignItems: 'center', paddingTop: 16 },
  lien: { color: '#7D8491', fontSize: 14, textDecorationLine: 'underline' },
});