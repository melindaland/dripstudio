import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import type { Vetement } from "@/types/dressing";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/detail-vetement.styles";

type Props = {
  vetement: Vetement;
};

export function InformationsDetailVetement({ vetement }: Props) {
  const { couleurs, familles } = useTheme();
  const derniereFois = vetement.usage.derniere_fois_porte
    ? new Date(vetement.usage.derniere_fois_porte).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "short",
      })
    : "Jamais";

  return (
    <View style={styles.contenu}>
      <View style={styles.titreLigne}>
        <Text
          numberOfLines={2}
          style={[
            styles.titre,
            { color: couleurs.texte, fontFamily: familles.titre },
          ]}
        >
          {vetement.nom}
        </Text>
        {vetement.usage.jamais_porte ? (
          <Text
            style={[
              styles.badge,
              {
                backgroundColor: couleurs.lime,
                color: couleurs.texte,
                fontFamily: familles.corpsGras,
              },
            ]}
          >
            Jamais portée
          </Text>
        ) : null}
      </View>

      <View style={styles.pastilles}>
        {vetement.categorie?.emplacement ? (
          <Text style={[styles.pastille, { borderColor: couleurs.bordure, color: couleurs.texte }]}>
            {vetement.categorie.emplacement}
          </Text>
        ) : null}
        {vetement.couleur_hex ? (
          <Text style={[styles.pastille, { borderColor: couleurs.bordure, color: couleurs.texte }]}>
            {vetement.couleur_hex}
          </Text>
        ) : null}
        {vetement.motif ? (
          <Text style={[styles.pastille, { borderColor: couleurs.bordure, color: couleurs.texte }]}>
            {vetement.motif}
          </Text>
        ) : null}
        <Text style={[styles.pastille, { borderColor: couleurs.bordure, color: couleurs.texte }]}>
          {vetement.temperatures.min} à {vetement.temperatures.max}°
        </Text>
      </View>

      <View style={styles.stats}>
        <View
          style={[
            styles.stat,
            { borderColor: couleurs.bordure, backgroundColor: couleurs.surface },
          ]}
        >
          <Text style={[styles.valeurStat, { color: couleurs.texte, fontFamily: familles.corpsGras }]}>
            {vetement.usage.nb_ports}
          </Text>
          <Text style={[styles.libelleStat, { color: couleurs.texteSecondaire, fontFamily: familles.corps }]}>
            {vetement.usage.nb_ports > 1 ? "ports enregistrés" : "port enregistré"}
          </Text>
        </View>

        <View
          style={[
            styles.stat,
            { borderColor: couleurs.bordure, backgroundColor: couleurs.surface },
          ]}
        >
          <Text style={[styles.valeurStat, { color: couleurs.texte, fontFamily: familles.corpsGras }]}>
            {derniereFois}
          </Text>
          <Text style={[styles.libelleStat, { color: couleurs.texteSecondaire, fontFamily: familles.corps }]}>
            dernière fois portée
          </Text>
        </View>
      </View>

      <Text
        style={[
          styles.note,
          {
            backgroundColor: couleurs.surface2,
            color: couleurs.texte,
            fontFamily: familles.corps,
          },
        ]}
      >
        Cette pièce sera conservée dans la tenue proposée, même si la météo ne correspond pas à sa plage de température.
      </Text>

      <Pressable
        onPress={() =>
          router.push({
            pathname: "/generation/[vetementId]",
            params: { vetementId: String(vetement.id) },
          })
        }
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.boutonPrincipal,
          { backgroundColor: couleurs.boutonFond },
          pressed && { opacity: 0.8 },
        ]}
      >
        <Text
          style={[
            styles.texteBouton,
            { color: couleurs.boutonTexte, fontFamily: familles.corpsGras },
          ]}
        >
          La porter aujourd’hui
        </Text>
      </Pressable>
    </View>
  );
}
