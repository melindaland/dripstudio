import { Image } from "expo-image";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import type { Proposition } from "@/types/accueil";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/accueil.styles";

type Props = {
  proposition: Proposition | undefined;
  meteoDisponible: boolean;
  generationEnCours: boolean;
  enregistrementEnCours: boolean;
  dejaEnregistre: boolean;
  onGenerer: () => void;
  onRegenerer: () => void;
  onEnregistrer: (proposition: Proposition) => void;
};

export function LookDuJour({
  proposition,
  meteoDisponible,
  generationEnCours,
  enregistrementEnCours,
  dejaEnregistre,
  onGenerer,
  onRegenerer,
  onEnregistrer,
}: Props) {
  const { couleurs, familles } = useTheme();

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

      <View style={[styles.carteLook, { backgroundColor: couleurs.sauge }]}>
        <View style={styles.contenuLook}>
          {proposition ? (
            <>
              <Text
                style={[styles.descriptionLook, { color: couleurs.texte }]}
              >
                {proposition.contexte.description}. Look adapté à{" "}
                {Math.round(proposition.contexte.temperature)}°.
              </Text>

              <View style={styles.apercuPieces}>
                {proposition.pieces.slice(0, 3).map((piece) => (
                  <View
                    key={piece.id}
                    style={[
                      styles.apercuPiece,
                      { backgroundColor: couleurs.surface },
                    ]}
                  >
                    {piece.photo_url ? (
                      <Image
                        source={{ uri: piece.photo_url }}
                        contentFit="cover"
                        style={styles.imageApercu}
                      />
                    ) : (
                      <Text style={styles.texteApercu}>{piece.nom}</Text>
                    )}
                  </View>
                ))}
              </View>

              <View style={styles.actionsLook}>
                <Pressable
                  onPress={onRegenerer}
                  disabled={generationEnCours}
                  style={[
                    styles.boutonLookSecondaire,
                    { borderColor: couleurs.texte },
                  ]}
                >
                  <Text
                    style={[
                      styles.texteBoutonSecondaire,
                      { color: couleurs.texte },
                    ]}
                  >
                    Régénérer
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => onEnregistrer(proposition)}
                  disabled={enregistrementEnCours || dejaEnregistre}
                  style={[
                    styles.boutonLook,
                    { backgroundColor: couleurs.texte },
                  ]}
                >
                  <Text
                    style={[styles.texteBouton, { color: couleurs.fond }]}
                  >
                    {enregistrementEnCours
                      ? "Enregistrement…"
                      : dejaEnregistre
                        ? "Look enregistré"
                        : "Enregistrer"}
                  </Text>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <Text
                style={[styles.descriptionLook, { color: couleurs.texte }]}
              >
                Générez une tenue avec les pièces de votre dressing, adaptée
                à la météo du jour.
              </Text>

              <Pressable
                onPress={onGenerer}
                disabled={generationEnCours || !meteoDisponible}
                style={[
                  styles.boutonLook,
                  { backgroundColor: couleurs.texte },
                ]}
              >
                {generationEnCours ? (
                  <ActivityIndicator color={couleurs.lime} />
                ) : (
                  <Text
                    style={[styles.texteBouton, { color: couleurs.fond }]}
                  >
                    Générer →
                  </Text>
                )}
              </Pressable>
            </>
          )}
        </View>

        {!proposition && (
          <View
            style={[
              styles.apercuVide,
              { backgroundColor: couleurs.surface2 },
            ]}
          >
            <Text style={[styles.texteApercu, { color: couleurs.texte }]}>
              Aperçu
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
