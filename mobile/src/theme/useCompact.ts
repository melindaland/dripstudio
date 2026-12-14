/** Detecte les petits ecrans, pour reduire les marges */

import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Point de rupture de la charte pour iPhone SE (667 pt). useWindowDimensions suit la taille reelle
 * de la fenetre, contrairement a Dimensions.get
 */
export const HAUTEUR_COMPACTE = 700;

export function useCompact(): boolean {
  const { height } = useWindowDimensions();
  return height < HAUTEUR_COMPACTE;
}

/**
 * Espace sous le dernier element d un ecran empile
 *
 * Sans barre d onglets, le contenu descend jusqu au bas de l ecran :
 * la barre d accueil et les coins arrondis de l iPhone mangeaient
 * alors les boutons du bas
 */
export function useMargeBas(): number {
  const insets = useSafeAreaInsets();
  return insets.bottom + 24;
}
