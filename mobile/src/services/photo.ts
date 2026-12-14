/** Construit la source d'une photo servie par l'API, jeton compris */

import { jetonActuel } from "@/services/api";

/**
 * Forme minimale acceptee aussi bien par le composant Image de
 * react-native que par celui d expo-image
 *
 * On evite volontairement d importer le type ImageSource de l un
 * des deux : il ne serait alors utilisable que par celui la
 */
export type SourcePhoto = {
  uri: string;
  headers?: Record<string, string>;
};

/**
 * Construit la source d une photo de vetement
 *
 * Les photos ne sont plus sur un disque public : elles passent par
 * une route Laravel protegee par auth:sanctum. Un composant Image
 * telecharge son URL lui meme, sans traverser l intercepteur axios,
 * le jeton doit donc etre joint explicitement
 */
export function sourcePhoto(
  url: string | null | undefined,
): SourcePhoto | undefined {
  // undefined et non null : la prop source accepte l absence de
  // valeur, mais refuse null
  if (!url) {
    return undefined;
  }

  const jeton = jetonActuel();

  if (jeton === null) {
    return { uri: url };
  }

  return { uri: url, headers: { Authorization: `Bearer ${jeton}` } };
}
