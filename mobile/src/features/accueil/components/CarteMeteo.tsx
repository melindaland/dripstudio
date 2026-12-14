/** Carte meteo du jour : temperature, vent et pluie */

import { ActivityIndicator, Text, View } from "react-native";

import { MessageErreurCompacte } from "@/components/feedback/MessageErreurCompacte";
import { Cloud, CloudSunny, Rain, SunLight } from "iconoir-react-native";

import type { Meteo } from "@/types/accueil";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/accueil.styles";

type Props = {
  meteo: Meteo | undefined;
  chargement: boolean;
  erreur: boolean;
  onReessayer: () => void;
};

export function CarteMeteo({ meteo, chargement, erreur, onReessayer }: Props) {
  const { couleurs, familles } = useTheme();

  const IconeMeteo =
    meteo?.code === 0
      ? SunLight
      : meteo?.code === 1 || meteo?.code === 2
        ? CloudSunny
        : (meteo?.pluie_probabilite ?? 0) > 35
          ? Rain
          : Cloud;

  return (
    <View
      style={[styles.carteMeteo, { backgroundColor: couleurs.surfaceSurEncre }]}
    >
      {chargement ? (
        <View style={styles.etatMeteo}>
          <ActivityIndicator color={couleurs.lime} />
          <Text style={[styles.texteMeteo, { color: couleurs.surEncre }]}>
            Récupération de la météo…
          </Text>
        </View>
      ) : erreur ? (
        <MessageErreurCompacte
          titre="Météo indisponible"
          message="Vérifiez l’autorisation de localisation puis réessayez."
          onReessayer={onReessayer}
        />
      ) : meteo ? (
        <>
          <View style={styles.ligneMeteo}>
            <View style={styles.villeZone}>
              <IconeMeteo
                width={28}
                height={28}
                color={couleurs.lime}
                strokeWidth={1.8}
              />
              <View>
                <Text
                  style={[
                    styles.ville,
                    {
                      color: couleurs.surEncre,
                      fontFamily: familles.corpsGras,
                    },
                  ]}
                >
                  {meteo.ville}
                </Text>
                <Text
                  style={[styles.texteMeteo, { color: couleurs.surEncreDoux }]}
                >
                  {meteo.description}
                </Text>
              </View>
            </View>

            <Text
              style={[
                styles.temperature,
                {
                  color: couleurs.surEncre,
                  fontFamily: familles.corpsTresGras,
                },
              ]}
            >
              {Math.round(meteo.temperature)}°
            </Text>
          </View>

          <View
            style={[
              styles.detailsMeteo,
              { borderTopColor: couleurs.bordureSurEncre },
            ]}
          >
            <Text
              style={[styles.detailMeteo, { color: couleurs.surEncreDoux }]}
            >
              Ressenti {Math.round(meteo.ressenti)}°
            </Text>
            <Text
              style={[styles.detailMeteo, { color: couleurs.surEncreDoux }]}
            >
              Vent {meteo.vent} km/h
            </Text>
            <Text
              style={[styles.detailMeteo, { color: couleurs.surEncreDoux }]}
            >
              Pluie {meteo.pluie_probabilite} %
            </Text>
          </View>
        </>
      ) : null}
    </View>
  );
}
