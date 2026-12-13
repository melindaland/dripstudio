import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";

import type { Proposition } from "@/types/accueil";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/accueil.styles";
import { sourcePhoto } from "@/services/photo";

type Props = {
  proposition: Proposition;
  generationEnCours: boolean;
  enregistrementEnCours: boolean;
  dejaEnregistre: boolean;
  onRegenerer: () => void;
  onEnregistrer: (proposition: Proposition) => void;
};

export function LookPropose({
  proposition,
  generationEnCours,
  enregistrementEnCours,
  dejaEnregistre,
  onRegenerer,
  onEnregistrer,
}: Props) {
  const { couleurs } = useTheme();

  return (
    <View style={styles.contenuLook}>
      <Text style={[styles.descriptionLook, { color: couleurs.texte }]}>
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
                source={sourcePhoto(piece.photo_url)}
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
          style={[styles.boutonLook, { backgroundColor: couleurs.texte }]}
        >
          <Text style={[styles.texteBouton, { color: couleurs.fond }]}>
            {enregistrementEnCours
              ? "Enregistrement…"
              : dejaEnregistre
                ? "Look enregistré"
                : "Enregistrer"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
