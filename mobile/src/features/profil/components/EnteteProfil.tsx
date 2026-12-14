/** En-tete du profil, avec les trois compteurs du dressing */

import type { ReactNode } from "react";
import { Text, View } from "react-native";

import { MessageErreurCompacte } from "@/components/feedback/MessageErreurCompacte";
import { BasculeTheme } from "@/components/ui/BasculeTheme";
import { EnteteEncre } from "@/components/ui/EnteteEncre";

import type { StatistiquesProfil } from "@/features/profil/hooks/useStatistiquesProfil";
import { useTheme } from "@/theme/useTheme";
import { creerStylesProfil } from "../styles/profil.styles";

type Props = {
  pseudo: string;
  statistiques: StatistiquesProfil | undefined;
  chargement: boolean;
  erreur: boolean;
  onReessayer: () => void;
};

export function EnteteProfil({
  pseudo,
  statistiques,
  chargement,
  erreur,
  onReessayer,
}: Props) {
  const { couleurs, familles } = useTheme();
  const styles = creerStylesProfil(couleurs, familles);
  const tauxRotation =
    statistiques && statistiques.nombrePieces > 0
      ? Math.round(
          ((statistiques.nombrePieces - statistiques.jamaisPortees) /
            statistiques.nombrePieces) *
            100,
        )
      : 0;

  const message = chargement
    ? "Calcul de l’activité de votre dressing…"
    : erreur
      ? "Les statistiques sont momentanément indisponibles."
      : !statistiques || statistiques.nombrePieces === 0
        ? "Ajoutez des pièces pour suivre votre dressing."
        : "Vous avez fait tourner " +
          tauxRotation +
          " % de votre garde-robe. " +
          statistiques.jamaisPortees +
          " pièces attendent encore leur tour.";

  return (
    <EnteteEncre>
      <View style={styles.texteEnteteProfil}>
        <View style={styles.ligneEnteteProfil}>
          <Text style={styles.surTitreProfil}>COMPTE</Text>
          <BasculeTheme surFondSombre />
        </View>
        <Text
          numberOfLines={1}
          style={[styles.nomProfil, { fontFamily: familles.titre }]}
        >
          {pseudo || "Mon profil"}
        </Text>
      </View>

      <View style={styles.grilleStatistiques}>
        <CarteStatistique
          valeur={chargement ? "—" : String(statistiques?.nombrePieces ?? "—")}
          libelle={<>pièces au dressing</>}
        />
        <CarteStatistique
          accent
          valeur={chargement ? "—" : String(statistiques?.jamaisPortees ?? "—")}
          libelle={<>jamais portées</>}
        />
        <CarteStatistique
          valeur={chargement ? "—" : String(statistiques?.looksFavoris ?? "—")}
          libelle={<>looks en favoris</>}
        />
      </View>

      {erreur ? (
        <MessageErreurCompacte
          titre="Statistiques indisponibles"
          message="Impossible de charger l’activité de votre dressing."
          onReessayer={onReessayer}
        />
      ) : (
        <View style={styles.conseilProfil}>
          <Text style={styles.texteConseilProfil}>{message}</Text>
        </View>
      )}
    </EnteteEncre>
  );
}

type CarteStatistiqueProps = {
  valeur: string;
  libelle: ReactNode;
  accent?: boolean;
};

function CarteStatistique({
  valeur,
  libelle,
  accent = false,
}: CarteStatistiqueProps) {
  const { couleurs, familles } = useTheme();
  const styles = creerStylesProfil(couleurs, familles);

  return (
    <View
      style={[styles.carteStatistique, accent && styles.carteStatistiqueAccent]}
    >
      <Text
        style={[
          styles.valeurStatistique,
          {
            color: accent ? couleurs.surLime : couleurs.surEncre,
            fontFamily: familles.corpsGras,
          },
        ]}
      >
        {valeur}
      </Text>
      <Text
        style={[
          styles.libelleStatistique,
          accent && styles.libelleStatistiqueAccent,
        ]}
      >
        {libelle}
      </Text>
    </View>
  );
}
