import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COULEURS } from '@/constants/couleurs';
import { MOTIFS } from '@/constants/motifs';
import { useCaptureVetement } from '@/features/ajouter/hooks/useCaptureVetement';
import { styles } from '@/features/ajouter/styles/capture.styles';

/** Conseils de prise de vue, affichés avant que la photo soit prise */
const CONSEILS = [
  'Posez le vêtement sur un fond uni et contrasté',
  'Cadrez la pièce entière, à plat ou sur cintre',
  'Préférez la lumière du jour, sans flash ni contre-jour',
  'Un seul vêtement par photo',
];

export default function CaptureScreen() {
  const c = useCaptureVetement();

  // Le scan renvoie souvent une teinte absente de la palette, comme
  // #26262A. On l'ajoute en tête pour qu'elle soit visible et choisie,
  // au lieu de n'apparaître nulle part
  const couleurDetectee =
    c.couleurHex && !COULEURS.some((col) => col.hex === c.couleurHex)
      ? { nom: 'Détectée', hex: c.couleurHex }
      : null;

  const palette = couleurDetectee ? [couleurDetectee, ...COULEURS] : COULEURS;

  return (
    <SafeAreaView style={styles.conteneur} edges={['top']}>
      <ScrollView contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">

        <Text style={styles.titre}>Ajouter un vêtement</Text>
        <Text style={styles.sousTitre}>Photographiez la pièce sur un fond uni</Text>

        {/* ═══ Photo ═══ */}
        <View style={styles.zonePhoto}>
          {c.photoUri ? (
            <Image source={{ uri: c.photoUri }} style={styles.photo} resizeMode="cover" />
          ) : (
            <Text style={styles.placeholder}>Aucune photo pour l’instant</Text>
          )}

          {c.scanEnCours && (
            <View style={styles.voile}>
              <ActivityIndicator size="large" color="#FFFFFF" />
              <Text style={styles.voileTexte}>Analyse du vêtement…</Text>
              <Text style={styles.voileDetail}>Cela prend quelques secondes</Text>
            </View>
          )}
        </View>

        {/* ═══ État du scan, visible même en faisant défiler ═══ */}
        {c.scanEnCours && (
          <View style={styles.bandeauScan}>
            <ActivityIndicator size="small" color="#574B60" />
            <Text style={styles.bandeauTexte}>Reconnaissance en cours</Text>
          </View>
        )}

        {!c.scanEnCours && c.sourceScan === 'ia' && (
          <View style={styles.bandeauReussi}>
            <Text style={styles.bandeauReussiTexte}>
              ✓ Champs remplis automatiquement, vérifiez-les
            </Text>
          </View>
        )}

        {!c.scanEnCours && c.sourceScan === 'couleur' && (
          <View style={styles.bandeauPartiel}>
            <Text style={styles.bandeauTexte}>
              Seule la couleur a été détectée, complétez le reste
            </Text>
          </View>
        )}

        <View style={styles.boutonsPhoto}>
          <Pressable style={styles.boutonPrincipal} onPress={c.prendrePhoto}>
            <Text style={styles.boutonPrincipalTexte}>Prendre une photo</Text>
          </Pressable>
          <Pressable style={styles.boutonSecondaire} onPress={c.choisirDansGalerie}>
            <Text style={styles.boutonSecondaireTexte}>Choisir dans la galerie</Text>
          </Pressable>
        </View>

        {/* ═══ Conseils, seulement tant qu'aucune photo n'est prise ═══ */}
        {!c.photoUri && (
          <View style={styles.conseils}>
            <Text style={styles.conseilsTitre}>Pour une bonne reconnaissance</Text>
            {CONSEILS.map((conseil) => (
              <View key={conseil} style={styles.conseilLigne}>
                <Text style={styles.conseilPuce}>•</Text>
                <Text style={styles.conseilTexte}>{conseil}</Text>
              </View>
            ))}
          </View>
        )}

        {/* ═══ Catégorie ═══ */}
        <Text style={styles.label}>Catégorie</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pastilles}>
          {c.categories?.map((categorie) => {
            const choisie = categorie.id === c.categorieId;
            return (
              <Pressable
                key={categorie.id}
                onPress={() => c.choisirCategorie(categorie)}
                style={[styles.pastille, choisie && styles.pastilleActive]}>
                <Text style={[styles.pastilleTexte, choisie && styles.pastilleTexteActive]}>
                  {categorie.nom}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* ═══ Nom ═══ */}
        <Text style={styles.label}>Nom</Text>
        <TextInput
          style={styles.champ}
          value={c.nom}
          onChangeText={c.setNom}
          placeholder="T-shirt blanc Uniqlo"
          placeholderTextColor="#C0C5C1"
          maxLength={100}
        />

        {/* ═══ Motif ═══ */}
        <Text style={styles.label}>Motif</Text>
        <View style={styles.pastillesEnGrille}>
          {MOTIFS.map((unMotif) => {
            const choisi = unMotif === c.motif;
            return (
              <Pressable
                key={unMotif}
                // Toucher un motif déjà choisi le désélectionne
                onPress={() => c.setMotif(choisi ? '' : unMotif)}
                style={[styles.pastille, choisi && styles.pastilleActive]}>
                <Text style={[styles.pastilleTexte, choisi && styles.pastilleTexteActive]}>
                  {unMotif}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* ═══ Couleur ═══ */}
        <Text style={styles.label}>Couleur dominante</Text>
        <View style={styles.couleurs}>
          {palette.map((couleur) => {
            const choisie = couleur.hex === c.couleurHex;
            return (
              <Pressable
                key={couleur.hex}
                onPress={() => c.setCouleurHex(couleur.hex)}
                style={styles.couleurItem}>
                <View
                  style={[
                    styles.couleurRond,
                    { backgroundColor: couleur.hex },
                    choisie && styles.couleurRondActif,
                  ]}
                />
                <Text style={[styles.couleurNom, choisie && styles.couleurNomActif]}>
                  {couleur.nom}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* ═══ Températures ═══ */}
        <Text style={styles.label}>Plage de température (°C)</Text>
        <View style={styles.ligneTemp}>
          <View style={styles.champTempZone}>
            <Text style={styles.miniLabel}>Minimum</Text>
            <TextInput
              style={styles.champ}
              value={c.tempMin}
              onChangeText={c.setTempMin}
              keyboardType="numbers-and-punctuation"
              placeholder="-5"
              placeholderTextColor="#C0C5C1"
            />
          </View>
          <View style={styles.champTempZone}>
            <Text style={styles.miniLabel}>Maximum</Text>
            <TextInput
              style={styles.champ}
              value={c.tempMax}
              onChangeText={c.setTempMax}
              keyboardType="numbers-and-punctuation"
              placeholder="20"
              placeholderTextColor="#C0C5C1"
            />
          </View>
        </View>

        {/* ═══ Enregistrement ═══ */}
        <Pressable
          style={[
            styles.boutonValider,
            (!c.formulaireComplet || c.envoiEnCours) && styles.boutonDesactive,
          ]}
          disabled={!c.formulaireComplet || c.envoiEnCours}
          onPress={c.enregistrer}>
          <Text style={styles.boutonPrincipalTexte}>
            {c.envoiEnCours ? 'Envoi en cours…' : 'Enregistrer le vêtement'}
          </Text>
        </Pressable>

        {c.photoUri && (
          <Pressable onPress={c.viderFormulaire} style={styles.lienZone}>
            <Text style={styles.lien}>Tout recommencer</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}