/** Caracteristiques d'un vetement sur sa fiche */

import { router } from "expo-router";
import { Text, View } from "react-native";

import { BlocConseil } from "@/components/ui/BlocConseil";
import { Bouton } from "@/components/ui/Bouton";
import { Pastille } from "@/components/ui/Pastille";
import { COULEURS } from "@/constants/couleurs-vetements";
import type { Vetement } from "@/types/dressing";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/detail-vetement.styles";

type Props = {
  vetement: Vetement;
};

function nomCouleur(hex: string): string | null {
  const trouvee = COULEURS.find(
    (couleur) => couleur.hex.toLowerCase() === hex.toLowerCase(),
  );
  // Hors palette : pas de pastille plutot qu un code illisible
  return trouvee ? trouvee.nom : null;
}

/** Phrase du bloc conseil, tiree de l historique de port */
function conseil(vetement: Vetement): string {
  if (vetement.usage.jamais_porte) {
    return "Elle n'a jamais quitté le cintre. Composez une tenue autour d'elle pour la sortir enfin.";
  }

  const derniere = vetement.usage.derniere_fois_porte;
  if (derniere) {
    const mois = Math.floor(
      (Date.now() - new Date(derniere).getTime()) / (1000 * 60 * 60 * 24 * 30),
    );
    if (mois >= 2) {
      return `Pas portée depuis ${mois} mois. C'est le bon moment pour la remettre en rotation.`;
    }
  }

  return "Cette pièce tourne bien dans votre garde-robe.";
}

export function InformationsDetailVetement({ vetement }: Props) {
  const { couleurs, familles } = useTheme();
  const couleur = vetement.couleur_hex ? nomCouleur(vetement.couleur_hex) : null;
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
          <Pastille libelle="Jamais portée" accent petite />
        ) : null}
      </View>
      <View style={styles.pastilles}>
        {vetement.categorie ? (
          <Pastille libelle={vetement.categorie.nom} petite />
        ) : null}
        {couleur ? <Pastille libelle={couleur} petite /> : null}
        {vetement.motif ? <Pastille libelle={vetement.motif} petite /> : null}
        <Pastille
          libelle={`${vetement.temperatures.min} à ${vetement.temperatures.max}°`}
          petite
        />
      </View>
      <View style={styles.stats}>
        <View
          style={[
            styles.stat,
            {
              borderColor: couleurs.bordure,
              backgroundColor: couleurs.surface,
            },
          ]}
        >
          <Text
            style={[
              styles.valeurStat,
              { color: couleurs.texte, fontFamily: familles.corpsGras },
            ]}
          >
            {vetement.usage.nb_ports}
          </Text>
          <Text
            style={[
              styles.libelleStat,
              { color: couleurs.texteSecondaire, fontFamily: familles.corps },
            ]}
          >
            {vetement.usage.nb_ports > 1
              ? "ports enregistrés"
              : "port enregistré"}
          </Text>
        </View>

        <View
          style={[
            styles.stat,
            {
              borderColor: couleurs.bordure,
              backgroundColor: couleurs.surface,
            },
          ]}
        >
          <Text
            style={[
              styles.valeurStat,
              { color: couleurs.texte, fontFamily: familles.corpsGras },
            ]}
          >
            {derniereFois}
          </Text>
          <Text
            style={[
              styles.libelleStat,
              { color: couleurs.texteSecondaire, fontFamily: familles.corps },
            ]}
          >
            dernière fois portée
          </Text>
        </View>
      </View>
      <BlocConseil texte={conseil(vetement)} />
      <Bouton
        libelle="Composer une tenue avec"
        pleineLargeur
        onPress={() =>
          router.push({
            pathname: "/generation/[vetementId]",
            params: { vetementId: String(vetement.id) },
          })
        }
      />
    </View>
  );
}