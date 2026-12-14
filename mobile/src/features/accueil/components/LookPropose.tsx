import { Pressable, Text, View } from "react-native";

import { MiseAPlatTenue } from "@/components/tenue/MiseAPlatTenue";

import type { Proposition } from "@/types/accueil";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/accueil.styles";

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
    <>
      <View style={styles.contenuLook}>
        <Text style={[styles.descriptionLook, { color: couleurs.texte }]}>
          {proposition.contexte.description}. Look adapté à{" "}
          {Math.round(proposition.contexte.temperature)}°.
        </Text>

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
              style={[styles.texteBoutonSecondaire, { color: couleurs.texte }]}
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

      {/**
       * Le cadre garde la place et la taille de l'ancien apercu
       * Fond clair sur la carte sauge, pour que les detourages ressortent
       */}
      <View
        style={[styles.apercuTenue, { backgroundColor: couleurs.surface2 }]}
      >
        <MiseAPlatTenue pieces={proposition.pieces} hauteur="100%" />
      </View>
    </>
  );
}
