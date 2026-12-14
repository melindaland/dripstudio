import { View } from "react-native";

import { MiseAPlatTenue } from "@/components/tenue/MiseAPlatTenue";
import { Pastille } from "@/components/ui/Pastille";
import type { Tenue } from "@/types/tenues";
import { useCompact } from "@/theme/useCompact";
import { useTheme } from "@/theme/useTheme";
import { styles } from "../styles/detail-tenue.styles";

type Props = { tenue: Tenue };

export function ApercuTenue({ tenue }: Props) {
  const { couleurs } = useTheme();
  const compact = useCompact();

  return (
    <View
      style={[
        styles.apercu,
        { backgroundColor: couleurs.sauge },
        compact && { minHeight: 300 },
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
      <View style={[styles.collage, compact && { height: 220 }]}>
        <MiseAPlatTenue pieces={tenue.pieces} hauteur="100%" />
      </View>

      {/* Les noms des pieces, sous le collage */}
      <View style={styles.pastilles}>
        {tenue.pieces.map((piece) => (
          <Pastille key={piece.id} petite libelle={piece.nom} />
        ))}
      </View>
    </View>
  );
}
