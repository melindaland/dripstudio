/** En-tete du dressing : recherche et filtres par emplacement */

import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

import type { Filtre } from "@/types/dressing";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/dressing.styles";

type Props = {
  filtre: Filtre;
  nombrePieces: number;
  nombreJamaisPortees: number;
  recherche: string;
  onChangeFiltre: (filtre: Filtre) => void;
  onChangeRecherche: (recherche: string) => void;
};

const FILTRES: { id: Filtre; titre: string }[] = [
  { id: "tous", titre: "Tous" },
  { id: "oubliees", titre: "Oubliées" },
  { id: "haut", titre: "Hauts" },
  { id: "bas", titre: "Bas" },
  { id: "pieds", titre: "Chaussures" },
  { id: "exterieur", titre: "Extérieur" },
  { id: "accessoire", titre: "Accessoires" },
];

export function EnteteDressing({
  filtre,
  nombrePieces,
  nombreJamaisPortees,
  recherche,
  onChangeFiltre,
  onChangeRecherche,
}: Props) {
  const { couleurs, familles } = useTheme();
  const sousTitre =
    `${nombrePieces} pièce${nombrePieces > 1 ? "s" : ""}` +
    (nombreJamaisPortees > 0
      ? ` · ${nombreJamaisPortees} jamais portée${nombreJamaisPortees > 1 ? "s" : ""}`
      : "");

  return (
    <View style={styles.entete}>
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
          {sousTitre}
        </Text>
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

      {/* Les pastilles defilent : elles ne tiennent plus sur une ligne */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.defilementFiltres}
        contentContainerStyle={styles.filtres}
      >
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
                  backgroundColor: actif ? couleurs.texte : couleurs.surface,
                  borderColor: couleurs.bordure,
                },
              ]}
            >
              {/* Point lime : le filtre qui sert l ecoresponsabilite */}
              {option.id === "oubliees" ? (
                <View style={[styles.pointFiltre, { backgroundColor: couleurs.lime }]} />
              ) : null}
              <Text
                style={{
                  color: actif ? couleurs.fond : couleurs.texteSecondaire,
                  fontFamily: actif ? familles.corpsGras : familles.corps,
                  fontSize: 13,
                }}
              >
                {option.titre}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
