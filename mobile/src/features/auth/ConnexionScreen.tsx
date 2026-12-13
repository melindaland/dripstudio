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

export default function ConnexionScreen() {
  const { couleurs, familles } = useTheme();
  const styles = useMemo(
    () => creerStylesAuth(couleurs, familles),
    [couleurs, familles],
  );

  const { connecter } = useAuth();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  const complet = email.trim().length > 0 && motDePasse.length > 0;

  async function valider() {
    setErreur(null);
    setEnCours(true);

    try {
      await connecter({ email: email.trim(), password: motDePasse });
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
            : (e.response?.data?.message ?? "Connexion impossible, réessayez."),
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
        <Text style={styles.titre}>Connexion</Text>
        <Text style={styles.accroche}>Retrouvez votre dressing</Text>

        {erreur !== null && (
          <View style={styles.erreur}>
            <Text style={styles.erreurTexte}>{erreur}</Text>
          </View>
        )}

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
            placeholder="Votre mot de passe"
            placeholderTextColor={couleurs.ongletInactif}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="current-password"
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
            <Text style={styles.boutonTexte}>Se connecter</Text>
          )}
        </Pressable>

        <Link href="/inscription" style={styles.lien}>
          Pas encore de compte ? Créer un compte
        </Link>
      </ScrollView>
    </SafeAreaView>
  );
}
