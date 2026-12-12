import { View, Text } from "react-native";

import type { Proposition } from "@/types/accueil";
import { useTheme } from "@/theme/useTheme";
import { ActionGenererLook } from "@/features/accueil/components/ActionGenererLook";
import { LookPropose } from "@/features/accueil/components/LookPropose";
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
        {proposition ? (
          <LookPropose
            proposition={proposition}
            generationEnCours={generationEnCours}
            enregistrementEnCours={enregistrementEnCours}
            dejaEnregistre={dejaEnregistre}
            onRegenerer={onRegenerer}
            onEnregistrer={onEnregistrer}
          />
        ) : (
          <ActionGenererLook
            meteoDisponible={meteoDisponible}
            generationEnCours={generationEnCours}
            onGenerer={onGenerer}
          />
        )}
      </View>
    </View>
  );
}
