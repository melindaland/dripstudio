import { Link } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "./AuthProvider";
import { creerStylesAuth } from "./styles/auth.styles";
import { useTheme } from "@/theme/useTheme";

export default function InscriptionScreen() {
  const { couleurs, familles } = useTheme();
  const styles = useMemo(
    () => creerStylesAuth(couleurs, familles),
    [couleurs, familles],
  );

  const { inscrire } = useAuth();
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  const complet =
    nom.trim().length > 0 &&
    email.trim().length > 0 &&
    motDePasse.length > 0 &&
    confirmation.length > 0;

  async function valider() {
    /**
     * On compare les deux mots de passe ici aussi
     */
    if (motDePasse !== confirmation) {
      setErreur("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setErreur(null);
    setEnCours(true);

    try {
      await inscrire({
        name: nom.trim(),
        email: email.trim(),
        password: motDePasse,
        password_confirmation: confirmation,
      });
    } catch (e: any) {
      const champs = e.response?.data?.errors;

      /**
       * 429 vient de la limitation de debit
       */
      if (e.response?.status === 429) {
        setErreur(
          "Trop de tentatives. Patientez une minute avant de réessayer.",
        );
      } else {
        setErreur(
          champs
            ? Object.values(champs).flat().join("\n")
            : (e.response?.data?.message ??
                "Inscription impossible, réessayez."),
        );
      }
    } finally {
      setEnCours(false);
    }
  }

  return (
    <SafeAreaView style={styles.ecran}>
      <ScrollView
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.titre}>Créer un compte</Text>
        <Text style={styles.accroche}>
          Huit caractères minimum, avec au moins une lettre et un chiffre
        </Text>

        {erreur !== null && (
          <View style={styles.erreur}>
            <Text style={styles.erreurTexte}>{erreur}</Text>
          </View>
        )}

        <View style={styles.champ}>
          <Text style={styles.libelle}>Prénom</Text>
          <TextInput
            style={styles.saisie}
            value={nom}
            onChangeText={setNom}
            placeholder="Mélinda"
            placeholderTextColor={couleurs.ongletInactif}
            autoCapitalize="words"
            maxLength={100}
          />
        </View>

        <View style={styles.champ}>
          <Text style={styles.libelle}>Adresse e-mail</Text>
          <TextInput
            style={styles.saisie}
            value={email}
            onChangeText={setEmail}
            placeholder="vous@exemple.fr"
            placeholderTextColor={couleurs.ongletInactif}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            inputMode="email"
          />
        </View>

        <View style={styles.champ}>
          <Text style={styles.libelle}>Mot de passe</Text>
          <TextInput
            style={styles.saisie}
            value={motDePasse}
            onChangeText={setMotDePasse}
            placeholder="Huit caractères minimum"
            placeholderTextColor={couleurs.ongletInactif}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
          />
        </View>

        <View style={styles.champ}>
          <Text style={styles.libelle}>Confirmer le mot de passe</Text>
          <TextInput
            style={styles.saisie}
            value={confirmation}
            onChangeText={setConfirmation}
            placeholder="Le même, à nouveau"
            placeholderTextColor={couleurs.ongletInactif}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            onSubmitEditing={() => complet && valider()}
            returnKeyType="go"
          />
        </View>

        <Pressable
          accessibilityRole="button"
          disabled={!complet || enCours}
          onPress={valider}
          style={[styles.bouton, (!complet || enCours) && styles.boutonInactif]}
        >
          {enCours ? (
            <ActivityIndicator color={couleurs.boutonTexte} />
          ) : (
            <Text style={styles.boutonTexte}>Créer mon compte</Text>
          )}
        </Pressable>

        <Link href="/connexion" style={styles.lien}>
          Déjà un compte ? Se connecter
        </Link>
      </ScrollView>
    </SafeAreaView>
  );
}
