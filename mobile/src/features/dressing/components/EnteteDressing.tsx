import { router } from "expo-router";
import { Pressable, Text, TextInput, View } from "react-native";

import type { Filtre } from "@/types/dressing";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/dressing.styles";

type Props = {
  filtre: Filtre;
  nombrePieces: number;
  recherche: string;
  onChangeFiltre: (filtre: Filtre) => void;
  onChangeRecherche: (recherche: string) => void;
};

const FILTRES: { id: Filtre; titre: string }[] = [
  { id: "tous", titre: "Tous" },
  { id: "haut", titre: "Hauts" },
  { id: "bas", titre: "Bas" },
  { id: "oubliees", titre: "Oubliées" },
];

export function EnteteDressing({
  filtre,
  nombrePieces,
  recherche,
  onChangeFiltre,
  onChangeRecherche,
}: Props) {
  const { couleurs, familles } = useTheme();

  return (
    <View style={styles.entete}>
      <View style={styles.titreLigne}>
        <View>
          <Text
            style={[
              styles.titre,
              { color: couleurs.texte, fontFamily: familles.titre },
            ]}
          >
            Dressing
          </Text>
          <Text
            style={[
              styles.sousTitre,
              {
                color: couleurs.texteSecondaire,
                fontFamily: familles.corps,
              },
            ]}
          >
            {nombrePieces} pièce(s)
          </Text>
        </View>

        <Pressable
          onPress={() => router.navigate("/ajouter")}
          accessibilityRole="button"
          accessibilityLabel="Ajouter un vêtement"
          style={[
            styles.boutonAjouter,
            { backgroundColor: couleurs.texte },
          ]}
        >
          <Text style={[styles.plus, { color: couleurs.lime }]}>＋</Text>
        </Pressable>
      </View>

      <TextInput
        value={recherche}
        onChangeText={onChangeRecherche}
        placeholder="Rechercher une pièce"
        placeholderTextColor={couleurs.texteSecondaire}
        style={[
          styles.recherche,
          {
            backgroundColor: couleurs.surface,
            borderColor: couleurs.bordure,
            color: couleurs.texte,
            fontFamily: familles.corps,
          },
        ]}
        accessibilityLabel="Rechercher dans le dressing"
        returnKeyType="search"
      />

      <View style={styles.filtres}>
        {FILTRES.map((option) => {
          const actif = filtre === option.id;

          return (
            <Pressable
              key={option.id}
              onPress={() => onChangeFiltre(option.id)}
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
                  fontSize: 13,
                }}
              >
                {option.titre}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
