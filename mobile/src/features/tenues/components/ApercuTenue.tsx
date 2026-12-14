/** Collage d'une tenue et liste de ses pieces */

import { View } from "react-native";

import { MiseAPlatTenue } from "@/components/tenue/MiseAPlatTenue";
import { Pastille } from "@/components/ui/Pastille";
import type { Tenue } from "@/types/tenues";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/detail-tenue.styles";

type Props = { tenue: Tenue };

export function ApercuTenue({ tenue }: Props) {
  const { couleurs } = useTheme();

  return (
    <View
      style={[
        styles.apercu,
        { backgroundColor: couleurs.sauge },
      ]}
    >
      <View style={styles.pastilles}>
        {tenue.contexte.description ? (
          <Pastille petite libelle={tenue.contexte.description} />
        ) : null}
        {tenue.contexte.temperature != null ? (
          <Pastille
            petite
            libelle={`${Math.round(Number(tenue.contexte.temperature))}°`}
          />
        ) : null}
      </View>

      {/* Les pieces superposees, comme sur l'accueil */}
      <View style={styles.collage}>
        <MiseAPlatTenue pieces={tenue.pieces} hauteur="100%" />
      </View>

    </View>
  );
}
