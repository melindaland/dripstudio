/** Ecran de profil : mensurations, ville et statistiques */

import { useMemo, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "../auth/AuthProvider";
import { EnteteProfil } from "@/features/profil/components/EnteteProfil";
import { SectionInformations } from "@/features/profil/components/SectionInformations";
import { SectionMensurations } from "@/features/profil/components/SectionMensurations";
import { useProfil } from "@/features/profil/hooks/useProfil";
import { useStatistiquesProfil } from "@/features/profil/hooks/useStatistiquesProfil";
import { useVilleDetectee } from "@/features/profil/hooks/useVilleDetectee";
import { useTheme } from "@/theme/useTheme";
import { creerStylesProfil } from "@/features/profil/styles/profil.styles";

type SaisieProfil = {
  pseudo: string;
  taille_haut: string;
  taille_bas: string;
  pointure: string;
};

function ouNull(valeur: string): string | null {
  const propre = valeur.trim();
  return propre.length > 0 ? propre : null;
}

export default function ProfilScreen() {
  const { couleurs, familles } = useTheme();
  const styles = useMemo(() => creerStylesProfil(couleurs, familles), [couleurs, familles]);
  const { profilQuery, enregistrement } = useProfil();
  const { utilisateur, deconnecter } = useAuth();
  const statistiquesQuery = useStatistiquesProfil();
  const villeQuery = useVilleDetectee(
    profilQuery.data?.ville_defaut,
    profilQuery.data !== undefined,
  );
  const cleCompte = String(utilisateur?.id ?? "profil");
  const [brouillons, setBrouillons] = useState<
    Record<string, Partial<SaisieProfil>>
  >({});
  const brouillon = brouillons[cleCompte] ?? {};
  const profilInitial = profilQuery.data;
  const saisie: SaisieProfil = {
    pseudo: brouillon.pseudo ?? profilInitial?.pseudo ?? "",
    taille_haut: brouillon.taille_haut ?? profilInitial?.taille_haut ?? "",
    taille_bas: brouillon.taille_bas ?? profilInitial?.taille_bas ?? "",
    pointure:
      brouillon.pointure ??
      (profilInitial?.pointure != null ? String(profilInitial.pointure) : ""),
  };

  function modifierSaisie<K extends keyof SaisieProfil>(
    champ: K,
    valeur: SaisieProfil[K],
  ) {
    setBrouillons((avant) => ({
      ...avant,
      [cleCompte]: { ...avant[cleCompte], [champ]: valeur },
    }));
  }

  function enregistrer() {
    const pointure = ouNull(saisie.pointure);
    if (pointure !== null) {
      const nombre = Number(pointure);
      if (!Number.isInteger(nombre) || nombre < 20 || nombre > 60) {
        Alert.alert("Pointure invalide", "Indiquez un nombre entre 20 et 60.");
        return;
      }
    }

    enregistrement.mutate({
      pseudo: ouNull(saisie.pseudo),
      taille_haut: ouNull(saisie.taille_haut),
      taille_bas: ouNull(saisie.taille_bas),
      pointure: pointure !== null ? Number(pointure) : null,
    });
  }

  if (profilQuery.isPending) {
    return (
      <SafeAreaView style={[styles.ecran, styles.etatCentre]}>
        <ActivityIndicator color={couleurs.lien} />
      </SafeAreaView>
    );
  }

  if (profilQuery.isError) {
    return (
      <SafeAreaView style={[styles.ecran, styles.etatCentre]}>
        <Text style={[styles.texteErreur, { color: couleurs.texteSecondaire, fontFamily: familles.corps }]}>Profil indisponible.</Text>
        <Pressable onPress={() => void profilQuery.refetch()} style={[styles.boutonPrincipal, { backgroundColor: couleurs.boutonFond }]}>
          <Text style={[styles.texteBouton, { color: couleurs.boutonTexte, fontFamily: familles.corpsGras }]}>Réessayer</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const ville = villeQuery.data?.nom ??
    (villeQuery.isPending ? "Recherche de la ville…" : "Localisation indisponible");

  return (
    <SafeAreaView style={styles.ecran} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.contenuProfil} keyboardShouldPersistTaps="handled">
        <EnteteProfil
          pseudo={saisie.pseudo || profilQuery.data?.pseudo || ""}
          statistiques={statistiquesQuery.data}
          chargement={statistiquesQuery.isPending}
          erreur={statistiquesQuery.isError}
          onReessayer={() => void statistiquesQuery.refetch()}
        />

        <SectionInformations
          pseudo={saisie.pseudo}
          ville={ville}
          villeDeSecours={villeQuery.data?.depuisSecours ?? false}
          onChangePseudo={(pseudo) => modifierSaisie("pseudo", pseudo)}
        />

        <SectionMensurations
          haut={saisie.taille_haut}
          bas={saisie.taille_bas}
          pointure={saisie.pointure}
          onChangeHaut={(taille_haut) => modifierSaisie("taille_haut", taille_haut)}
          onChangeBas={(taille_bas) => modifierSaisie("taille_bas", taille_bas)}
          onChangePointure={(pointure) => modifierSaisie("pointure", pointure)}
        />

        {/* Les deux boutons sont freres, jamais imbriques */}
        <View style={styles.zoneEnregistrement}>
          <Pressable
            onPress={enregistrer}
            disabled={enregistrement.isPending}
            accessibilityRole="button"
            style={[
              styles.boutonPrincipal,
              { backgroundColor: couleurs.boutonFond },
              enregistrement.isPending && styles.boutonInactif,
            ]}
          >
            {enregistrement.isPending ? (
              <ActivityIndicator color={couleurs.boutonTexte} />
            ) : (
              <Text
                style={[
                  styles.texteBouton,
                  { color: couleurs.boutonTexte, fontFamily: familles.corpsGras },
                ]}
              >
                Enregistrer les modifications
              </Text>
            )}
          </Pressable>

          {utilisateur !== null && (
            <Text
              style={[
                styles.compteConnecte,
                { color: couleurs.texteSecondaire, fontFamily: familles.corps },
              ]}
            >
              Connectée avec {utilisateur.email}
            </Text>
          )}

          <Pressable
            onPress={() => void deconnecter()}
            accessibilityRole="button"
            style={[styles.boutonSecondaire, { borderColor: couleurs.bordure }]}
          >
            <Text
              style={[
                styles.texteBouton,
                { color: couleurs.texteSecondaire, fontFamily: familles.corpsGras },
              ]}
            >
              Se déconnecter
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
