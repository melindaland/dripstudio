import { useWindowDimensions } from "react-native";

/**
 * Point de rupture de la charte pour iPhone SE (667 pt). useWindowDimensions suit la taille reelle
 * de la fenetre, contrairement a Dimensions.get
 */
export const HAUTEUR_COMPACTE = 700;

export function useCompact(): boolean {
  const { height } = useWindowDimensions();
  return height < HAUTEUR_COMPACTE;
}
