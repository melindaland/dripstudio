/** Collage des pieces d'une tenue, selon un gabarit fixe par emplacement */

import { Image } from "expo-image";
import { View, type DimensionValue } from "react-native";

import { sourcePhoto } from "@/services/photo";
import { useTheme } from "@/theme/useTheme";

type Piece = {
  id: number;
  nom: string;
  photo_url: string | null;
  categorie?: { nom: string; emplacement?: string } | null;
};

type Case = {
  gauche: number;
  haut: number;
  largeur: number;
  hauteur: number;
  angle: number;
};

/**
 * Position de chaque emplacement, en pourcentage du cadre
 *
 * Les angles sont fixes par emplacement, jamais tires au hasard :
 * une meme tenue doit garder exactement la meme allure d un
 * affichage a l autre
 *
 * Trois gabarits, car une tenue compte de deux a quatre pieces :
 * deux seulement quand une robe couvre le haut et le bas
 */
const GABARITS: Record<number, Record<string, Case>> = {
  2: {
    haut: { gauche: 10, haut: 0, largeur: 80, hauteur: 64, angle: 4 },
    pieds: { gauche: 20, haut: 64, largeur: 60, hauteur: 34, angle: 6 },
  },
  3: {
    haut: { gauche: 14, haut: 0, largeur: 72, hauteur: 50, angle: 4 },
    bas: { gauche: 18, haut: 36, largeur: 64, hauteur: 50, angle: -3 },
    pieds: { gauche: 20, haut: 72, largeur: 60, hauteur: 28, angle: 6 },
  },
  4: {
    exterieur: { gauche: 4, haut: 0, largeur: 64, hauteur: 50, angle: -5 },
    haut: { gauche: 30, haut: 4, largeur: 66, hauteur: 48, angle: 4 },
    bas: { gauche: 16, haut: 38, largeur: 64, hauteur: 48, angle: -3 },
    pieds: { gauche: 20, haut: 72, largeur: 60, hauteur: 28, angle: 6 },
  },
};

/** Du fond vers l avant : la veste derriere, les chaussures devant */
const ORDRE = ["exterieur", "haut", "bas", "pieds"];

type Props = {
  pieces: Piece[];
  /**
   * DimensionValue est le type de React Native pour une dimension
   * Il accepte un nombre de points comme un pourcentage du parent
   */
  hauteur?: DimensionValue;
};

export function MiseAPlatTenue({ pieces, hauteur = 280 }: Props) {
  const { couleurs } = useTheme();
  const avecPhoto = pieces.filter((piece) => piece.photo_url !== null);

  // Au dela de quatre pieces on garde le gabarit le plus riche
  const gabarit = GABARITS[Math.min(Math.max(avecPhoto.length, 2), 4)];

  const parEmplacement = new Map<string, Piece>();
  for (const piece of avecPhoto) {
    const emplacement = piece.categorie?.emplacement;
    if (emplacement && !parEmplacement.has(emplacement)) {
      parEmplacement.set(emplacement, piece);
    }
  }

  return (
    <View style={{ height: hauteur, width: "100%" }}>
      {ORDRE.map((emplacement) => {
        const piece = parEmplacement.get(emplacement);
        const place = gabarit[emplacement];

        if (!piece || !place) {
          return null;
        }

        return (
          <View
            key={piece.id}
            style={{
              position: "absolute",
              left: `${place.gauche}%`,
              top: `${place.haut}%`,
              width: `${place.largeur}%`,
              height: `${place.hauteur}%`,
              transform: [{ rotate: `${place.angle}deg` }],
            }}
          >
            {/**
             * L ombre est la meme image, teintee et decalee
             *
             * Ni elevation ni shadowOpacity ne conviennent : sur
             * Android l ombre suivrait le rectangle de la vue, donc
             * un carre sous un detourage transparent
             */}
            <Image
              source={sourcePhoto(piece.photo_url)}
              contentFit="contain"
              tintColor={couleurs.encre}
              style={{
                position: "absolute",
                left: 3,
                top: 5,
                right: -3,
                bottom: -5,
                opacity: 0.13,
              }}
            />
            <Image
              source={sourcePhoto(piece.photo_url)}
              contentFit="contain"
              style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }}
              accessibilityLabel={piece.nom}
            />
          </View>
        );
      })}
    </View>
  );
}
