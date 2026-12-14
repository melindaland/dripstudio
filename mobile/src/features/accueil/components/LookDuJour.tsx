/** Carte du look du jour, avec ses actions porter et regenerer */

import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { MiseAPlatTenue } from "@/components/tenue/MiseAPlatTenue";
import { Bouton } from "@/components/ui/Bouton";
import { Pastille } from "@/components/ui/Pastille";
import type { LookDuJour as Look } from "@/types/accueil";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/accueil.styles";

type Props = {
  look: Look | undefined;
  erreur: string | null;
  onReessayer: () => void;
};

const CADRES = [
  { libelle: "Haut", largeur: 96, hauteur: 72 },
  { libelle: "Bas", largeur: 84, hauteur: 78 },
  { libelle: "Chaussures", largeur: 76, hauteur: 40 },
];

export function LookDuJour({ look, erreur, onReessayer }: Props) {
  const { couleurs, familles } = useTheme();
  const ouvrir = () => router.push("/look-du-jour");
  const phrase = [
    styles.phraseLook,
    { color: couleurs.texte, fontFamily: familles.corpsGras },
  ];

  return (
    <View style={styles.section}>
      <Text
        style={[
          styles.titreSection,
          { color: couleurs.texte, fontFamily: familles.titre },
        ]}
      >
        Votre look du jour
      </Text>

      <View style={styles.carteLook}>
        {look ? (
          <Pressable
            onPress={ouvrir}
            accessibilityRole="button"
            accessibilityLabel="Ouvrir le look du jour"
            style={styles.collageLook}
          >
            <MiseAPlatTenue pieces={look.pieces} hauteur="100%" />
          </Pressable>
        ) : (
          <View style={styles.cadresLook}>
            {CADRES.map((cadre) => (
              <View
                key={cadre.libelle}
                style={[
                  styles.cadreLook,
                  {
                    width: cadre.largeur,
                    height: cadre.hauteur,
                    borderColor: couleurs.ongletInactif,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.texteCadreLook,
                    {
                      color: couleurs.texteSecondaire,
                      fontFamily: familles.corpsMoyen,
                    },
                  ]}
                >
                  {cadre.libelle}
                </Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.colonneLook}>
          {look ? (
            <>
              <View style={{ alignSelf: "flex-start" }}>
                <Pastille
                  petite
                  libelle={`${Math.round(look.contexte.temperature)}° · ${look.contexte.description}`}
                />
              </View>
              <Text style={phrase}>
                {look.enregistre
                  ? "Votre tenue est enregistrée."
                  : "Votre tenue est prête."}
              </Text>
              <Bouton libelle="Voir le look" compact onPress={ouvrir} />
            </>
          ) : erreur ? (
            <>
              <Text style={phrase}>{erreur}</Text>
              <Bouton
                libelle="Réessayer"
                variante="secondaire"
                compact
                onPress={onReessayer}
              />
            </>
          ) : (
            <Text style={phrase}>Composition de votre tenue…</Text>
          )}
        </View>
      </View>
    </View>
  );
}
