import { router } from "expo-router";
import { ArrowLeft } from "iconoir-react-native";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { MiseAPlatTenue } from "@/components/tenue/MiseAPlatTenue";
import { BlocConseil } from "@/components/ui/BlocConseil";
import { Bouton } from "@/components/ui/Bouton";
import { Pastille } from "@/components/ui/Pastille";
import { useAccueil } from "@/features/accueil/hooks/useAccueil";
import type { LookDuJour } from "@/types/accueil";
import { useMargeBas } from "@/theme/useCompact";
import { useTheme } from "@/theme/useTheme";
import { styles } from "./styles/accueil.styles";

function conseil(look: LookDuJour): { accroche: string; texte: string } {
  const total = look.pieces.length;
  const accroche = `${total} pièce${total > 1 ? "s" : ""} déjà dans votre dressing.`;

  const jamais = look.pieces.find((piece) => piece.usage.jamais_porte);
  if (jamais) {
    return {
      accroche,
      texte: `« ${jamais.nom} » n'a encore jamais été portée.`,
    };
  }

  // La piece qui dormait depuis le plus longtemps
  const plusAncienne = look.pieces
    .filter((piece) => piece.usage.derniere_fois_porte)
    .sort((a, b) =>
      (a.usage.derniere_fois_porte as string).localeCompare(
        b.usage.derniere_fois_porte as string,
      ),
    )[0];

  if (plusAncienne) {
    const mois = Math.floor(
      (Date.now() -
        new Date(plusAncienne.usage.derniere_fois_porte as string).getTime()) /
        (1000 * 60 * 60 * 24 * 30),
    );
    if (mois >= 2) {
      return {
        accroche,
        texte: `« ${plusAncienne.nom} » n'avait pas été portée depuis ${mois} mois.`,
      };
    }
  }

  return { accroche, texte: "Aucun achat nécessaire." };
}

export default function LookDuJourScreen() {
  const { couleurs, familles } = useTheme();
  const margeBas = useMargeBas();
  // Les requetes de l'accueil sont deja en cache
  const { lookQuery, erreurLook, regeneration, enregistrement, port } = useAccueil();
  const look = lookQuery.data;

  return (
    <SafeAreaView
      style={[styles.ecran, { backgroundColor: couleurs.fond }]}
      edges={["top"]}
    >
      <View style={styles.enteteLook}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Retour"
          style={[
            styles.boutonRetourLook,
            { backgroundColor: couleurs.surface },
          ]}
        >
          <ArrowLeft
            width={20}
            height={20}
            color={couleurs.texte}
            strokeWidth={1.8}
          />
        </Pressable>
        <Text
          style={[
            styles.titreEcranLook,
            { color: couleurs.texte, fontFamily: familles.titre },
          ]}
        >
          Look du jour
        </Text>
        {/* Meme largeur que le bouton retour, pour centrer le titre */}
        <View style={{ width: 42 }} />
      </View>

      {!look ? (
        <View style={styles.centreLook}>
          {erreurLook ? (
            <>
              <Text
                style={{
                  color: couleurs.texte,
                  fontFamily: familles.corps,
                  textAlign: "center",
                  paddingHorizontal: 24,
                }}
              >
                {erreurLook}
              </Text>
              <Bouton
                libelle="Réessayer"
                onPress={() => void lookQuery.refetch()}
              />
            </>
          ) : (
            <>
              <ActivityIndicator color={couleurs.lien} />
              <Text
                style={{
                  color: couleurs.texteSecondaire,
                  fontFamily: familles.corps,
                }}
              >
                Composition de votre tenue…
              </Text>
            </>
          )}
        </View>
      ) : (
        <ScrollView contentContainerStyle={[styles.contenuEcranLook, { paddingBottom: margeBas }]}>
          {/* Meme carte que la fiche d une tenue : meteo et collage ensemble */}
          <View style={[styles.carteEcranLook, { backgroundColor: couleurs.sauge }]}>
            <View style={styles.pastillesLook}>
            <Pastille
              petite
              libelle={`${Math.round(look.contexte.temperature)}°`}
            />
            <Pastille petite libelle={look.contexte.description} />
            </View>

            <View style={styles.grandCollageLook}>
              <MiseAPlatTenue pieces={look.pieces} hauteur="100%" />
            </View>
          </View>

          <BlocConseil {...conseil(look)} />

          <Bouton
            libelle={look.porte ? "Portée aujourd’hui" : "La porter aujourd’hui"}
            pleineLargeur
            desactive={look.porte}
            chargement={port.isPending}
            onPress={() => port.mutate(look)}
          />

          <View style={styles.actionsEcranLook}>
            <View style={{ flex: 1 }}>
              <Bouton
                libelle={look.enregistre ? "Enregistré" : "Enregistrer"}
                variante="accent"
                pleineLargeur
                desactive={look.enregistre}
                chargement={enregistrement.isPending}
                onPress={() => enregistrement.mutate(look)}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Bouton
                libelle="Autre idée"
                variante="secondaire"
                pleineLargeur
                chargement={regeneration.isPending}
                onPress={() => regeneration.mutate()}
              />
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
