import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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

const SAISIE_VIDE: SaisieProfil = {
  pseudo: "",
  taille_haut: "",
  taille_bas: "",
  pointure: "",
};

function ouNull(valeur: string): string | null {
  const propre = valeur.trim();
  return propre.length > 0 ? propre : null;
}

export default function ProfilScreen() {
  const { couleurs, familles } = useTheme();
  const styles = useMemo(() => creerStylesProfil(couleurs, familles), [couleurs, familles]);
  const { profilQuery, enregistrement } = useProfil();
  const statistiquesQuery = useStatistiquesProfil();
  const villeQuery = useVilleDetectee(
    profilQuery.data?.ville_defaut,
    profilQuery.data !== undefined,
  );
  const [saisie, setSaisie] = useState<SaisieProfil>(SAISIE_VIDE);

  useEffect(() => {
    const profil = profilQuery.data;
    if (!profil) return;

    setSaisie({
      pseudo: profil.pseudo ?? "",
      taille_haut: profil.taille_haut ?? "",
      taille_bas: profil.taille_bas ?? "",
      pointure: profil.pointure !== null ? String(profil.pointure) : "",
    });
  }, [profilQuery.data]);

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
        />

        <SectionInformations
          pseudo={saisie.pseudo}
          ville={ville}
          villeDeSecours={villeQuery.data?.depuisSecours ?? false}
          onChangePseudo={(pseudo) => setSaisie((avant) => ({ ...avant, pseudo }))}
        />

        <SectionMensurations
          haut={saisie.taille_haut}
          bas={saisie.taille_bas}
          pointure={saisie.pointure}
          onChangeHaut={(taille_haut) => setSaisie((avant) => ({ ...avant, taille_haut }))}
          onChangeBas={(taille_bas) => setSaisie((avant) => ({ ...avant, taille_bas }))}
          onChangePointure={(pointure) => setSaisie((avant) => ({ ...avant, pointure }))}
        />

        <View style={styles.zoneEnregistrement}>
          <Pressable
            onPress={enregistrer}
            disabled={enregistrement.isPending}
            accessibilityRole="button"
            style={[styles.boutonPrincipal, { backgroundColor: couleurs.boutonFond }, enregistrement.isPending && styles.boutonInactif]}
          >
            {enregistrement.isPending ? (
              <ActivityIndicator color={couleurs.boutonTexte} />
            ) : (
              <Text style={[styles.texteBouton, { color: couleurs.boutonTexte, fontFamily: familles.corpsGras }]}>Enregistrer les modifications</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
