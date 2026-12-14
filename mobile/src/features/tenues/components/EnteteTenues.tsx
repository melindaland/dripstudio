/** En-tete de l'onglet Tenues : compteur et filtre favoris */

import { Pressable, Text, View } from "react-native";

import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/tenues.styles";

type Props = {
  nombreTenues: number;
  favorisSeulement: boolean;
  onChangeFiltre: (favorisSeulement: boolean) => void;
};

const FILTRES = [
  { favoris: false, titre: "Toutes" },
  { favoris: true, titre: "Favoris" },
];

export function EnteteTenues({
  nombreTenues,
  favorisSeulement,
  onChangeFiltre,
}: Props) {
  const { couleurs, familles } = useTheme();

  return (
    <View style={styles.entete}>
      <Text
        style={{
          color: couleurs.texte,
          fontFamily: familles.titre,
          fontSize: 28,
        }}
      >
        Tenues
      </Text>
      <Text
        style={{
          color: couleurs.texteSecondaire,
          fontFamily: familles.corps,
          fontSize: 13,
        }}
      >
        {nombreTenues} tenue(s)
      </Text>

      <View style={styles.filtres}>
        {FILTRES.map((filtre) => {
          const actif = favorisSeulement === filtre.favoris;

          return (
            <Pressable
              key={String(filtre.favoris)}
              onPress={() => onChangeFiltre(filtre.favoris)}
              accessibilityRole="button"
              accessibilityState={{ selected: actif }}
              style={[
                styles.filtre,
                {
                  backgroundColor: actif
                    ? couleurs.texte
                    : couleurs.surface,
                  borderColor: couleurs.bordure,
                },
              ]}
            >
              <Text
                style={{
                  color: actif
                    ? couleurs.fond
                    : couleurs.texteSecondaire,
                  fontFamily: actif
                    ? familles.corpsGras
                    : familles.corps,
                }}
              >
                {filtre.titre}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
