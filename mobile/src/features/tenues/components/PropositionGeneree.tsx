import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";

import type { PropositionTenue } from "@/types/tenues";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/generation-vetement.styles";
import { sourcePhoto } from "@/services/photo";

type Props = {
  proposition: PropositionTenue;
  vetementForceId: number;
  enregistrementEnCours: boolean;
  tenueEnregistree: boolean;
  portEnCours: boolean;
  porteeAujourdHui: boolean;
  onEnregistrer: () => void;
  onPorter: () => void;
  onAutreIdee: () => void;
};

export function PropositionGeneree({
  proposition,
  vetementForceId,
  enregistrementEnCours,
  tenueEnregistree,
  portEnCours,
  porteeAujourdHui,
  onEnregistrer,
  onPorter,
  onAutreIdee,
}: Props) {
  const { couleurs, familles } = useTheme();

  return (
    <View style={styles.contenu}>
      <View style={[styles.zoneLook, { backgroundColor: couleurs.sauge }]}>
        <Text style={{ color: couleurs.texte, fontFamily: familles.titre, fontSize: 18 }}>
          Votre tenue du jour
        </Text>

        <View style={styles.pastilles}>
          <Text style={[styles.pastille, { backgroundColor: couleurs.surface, color: couleurs.texte, fontFamily: familles.corpsGras }]}>
            {Math.round(proposition.contexte.temperature)}°
          </Text>
          {proposition.contexte.description ? (
            <Text style={[styles.pastille, { backgroundColor: couleurs.surface, color: couleurs.texte, fontFamily: familles.corpsGras }]}>
              {proposition.contexte.description}
            </Text>
          ) : null}
        </View>

        <View style={styles.listePieces}>
          {proposition.pieces.map((piece) => {
            const estPieceChoisie = piece.id === vetementForceId;

            return (
              <View
                key={piece.id}
                style={[
                  styles.piece,
                  {
                    backgroundColor: couleurs.surface,
                    borderColor: estPieceChoisie ? couleurs.lime : couleurs.bordure,
                    borderWidth: estPieceChoisie ? 2 : 1,
                  },
                ]}
              >
                <View style={[styles.photoZone, { backgroundColor: couleurs.sauge }]}>
                  {piece.photo_url ? (
                    <Image
                      source={sourcePhoto(piece.photo_url)}
                      contentFit="cover"
                      style={styles.photo}
                    />
                  ) : (
                    <Text style={{ color: couleurs.texteSecondaire, fontSize: 10 }}>
                      Photo
                    </Text>
                  )}
                </View>
                <View style={styles.textePiece}>
                  <Text
                    numberOfLines={1}
                    style={[styles.nomPiece, { color: couleurs.texte, fontFamily: familles.corpsGras }]}
                  >
                    {piece.nom}
                  </Text>
                  <Text style={[styles.categorie, { color: couleurs.texteSecondaire, fontFamily: familles.corps }]}>
                    {piece.categorie?.nom ?? "Vêtement"}
                  </Text>
                  {estPieceChoisie ? (
                    <Text style={[styles.selection, { color: couleurs.lien, fontFamily: familles.corpsGras }]}>
                      Pièce choisie
                    </Text>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {proposition.avertissement ? (
        <Text
          accessibilityRole="alert"
          style={[
            styles.avertissement,
            {
              backgroundColor: couleurs.surface2,
              color: couleurs.texte,
              fontFamily: familles.corps,
            },
          ]}
        >
          {proposition.avertissement}
        </Text>
      ) : null}

      <View style={styles.actions}>
        <Pressable
          onPress={onEnregistrer}
          disabled={enregistrementEnCours || tenueEnregistree || portEnCours}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.bouton,
            { backgroundColor: couleurs.boutonFond },
            pressed && { opacity: 0.8 },
          ]}
        >
          <Text style={[styles.texteBouton, { color: couleurs.boutonTexte, fontFamily: familles.corpsGras }]}>
            {enregistrementEnCours
              ? "Enregistrement…"
              : tenueEnregistree
                ? "Look enregistré"
                : "Enregistrer"}
          </Text>
        </Pressable>

        <Pressable
          onPress={onPorter}
          disabled={portEnCours || porteeAujourdHui || enregistrementEnCours}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.bouton,
            styles.boutonSecondaire,
            { borderColor: couleurs.bordure },
            pressed && { opacity: 0.8 },
          ]}
        >
          <Text style={[styles.texteBouton, { color: couleurs.texte, fontFamily: familles.corpsGras }]}>
            {portEnCours
              ? "Mise à jour…"
              : porteeAujourdHui
                ? "Portée aujourd’hui"
                : "La porter aujourd’hui"}
          </Text>
        </Pressable>

        <Pressable
          onPress={onAutreIdee}
          disabled={portEnCours || enregistrementEnCours}
          accessibilityRole="button"
          style={styles.boutonLien}
        >
          <Text style={{ color: couleurs.lien, fontFamily: familles.corpsGras }}>
            Autre idée
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
