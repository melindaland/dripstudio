import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useProfil } from "@/features/profil/hooks/useProfil";
import { creerStylesProfil } from "@/features/profil/styles/profil.styles";
import { useTheme } from "@/theme/useTheme";

const CHAMPS = [
  { cle: "pseudo", libelle: "Pseudo", exemple: "Mélinda", max: 50 },
  {
    cle: "ville_defaut",
    libelle: "Ville par défaut",
    exemple: "Belfort",
    max: 100,
  },
  { cle: "taille_haut", libelle: "Taille haut", exemple: "M", max: 10 },
  { cle: "taille_bas", libelle: "Taille bas", exemple: "38", max: 10 },
  {
    cle: "pointure",
    libelle: "Pointure",
    exemple: "38",
    max: 2,
    numerique: true,
  },
] as const;

/** Une chaîne vide doit partir en null, pas en texte vide */
function ouNull(valeur: string | undefined): string | null {
  const propre = (valeur ?? "").trim();
  return propre.length > 0 ? propre : null;
}

export default function ProfilScreen() {
  const { couleurs, familles } = useTheme();
  const styles = useMemo(
    () => creerStylesProfil(couleurs, familles),
    [couleurs, familles],
  );

  const { profilQuery, enregistrement } = useProfil();
  const [saisie, setSaisie] = useState<Record<string, string>>({});

  /**
   * Les champs se remplissent quand la requête aboutit
   *
   * Sans cet effet, le formulaire resterait vide : useState ne lit
   * sa valeur initiale qu'une seule fois, avant l'arrivée des données
   */
  useEffect(() => {
    const profil = profilQuery.data;
    if (!profil) return;

    setSaisie({
      pseudo: profil.pseudo ?? "",
      ville_defaut: profil.ville_defaut ?? "",
      taille_haut: profil.taille_haut ?? "",
      taille_bas: profil.taille_bas ?? "",
      pointure: profil.pointure !== null ? String(profil.pointure) : "",
    });
  }, [profilQuery.data]);

  const enregistrer = () => {
    const pointure = ouNull(saisie.pointure);

    // Même règle que la validation Laravel, pour éviter un aller-retour
    if (pointure !== null) {
      const nombre = Number(pointure);
      if (!Number.isInteger(nombre) || nombre < 20 || nombre > 60) {
        Alert.alert("Pointure invalide", "Indiquez un nombre entre 20 et 60.");
        return;
      }
    }

    enregistrement.mutate({
      pseudo: ouNull(saisie.pseudo),
      ville_defaut: ouNull(saisie.ville_defaut),
      taille_haut: ouNull(saisie.taille_haut),
      taille_bas: ouNull(saisie.taille_bas),
      pointure: pointure !== null ? Number(pointure) : null,
    });
  };

  if (profilQuery.isPending) {
    return (
      <SafeAreaView style={[styles.ecran, styles.centre]}>
        <ActivityIndicator color={couleurs.texteSecondaire} />
      </SafeAreaView>
    );
  }

  if (profilQuery.isError) {
    return (
      <SafeAreaView style={[styles.ecran, styles.centre]}>
        <Text style={styles.sousTitre}>Profil indisponible</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.ecran}>
      <ScrollView
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.titre}>Profil</Text>
        <Text style={styles.sousTitre}>
          La ville sert de repli quand la géolocalisation est refusée
        </Text>

        {CHAMPS.map((champ) => (
          <View key={champ.cle} style={styles.champ}>
            <Text style={styles.libelle}>{champ.libelle}</Text>
            <TextInput
              style={styles.saisie}
              value={saisie[champ.cle] ?? ""}
              onChangeText={(texte) =>
                setSaisie((avant) => ({ ...avant, [champ.cle]: texte }))
              }
              placeholder={champ.exemple}
              placeholderTextColor={couleurs.ongletInactif}
              maxLength={champ.max}
              keyboardType={"numerique" in champ ? "number-pad" : "default"}
              autoCapitalize={champ.cle === "ville_defaut" ? "words" : "none"}
              returnKeyType="done"
            />
          </View>
        ))}

        <Pressable
          onPress={enregistrer}
          disabled={enregistrement.isPending}
          accessibilityRole="button"
          style={[
            styles.bouton,
            enregistrement.isPending && styles.boutonInactif,
          ]}
        >
          {enregistrement.isPending ? (
            <ActivityIndicator color={couleurs.boutonTexte} />
          ) : (
            <Text style={styles.boutonTexte}>Enregistrer</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
