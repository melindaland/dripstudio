/** Lecture et ecriture du jeton dans le coffre du telephone */

import * as SecureStore from "expo-secure-store";

/**
 * Rangement du jeton de session
 *
 * SecureStore utilise le Trousseau sur iOS et le Keystore sur Android :
 * le contenu est chiffré par le système et survit au redémarrage,
 * contrairement à une variable en mémoire
 */
const CLE = "dripstudio.jeton";

export async function lireJeton(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(CLE);
  } catch {
    return null;
  }
}

export async function ecrireJeton(jeton: string): Promise<void> {
  await SecureStore.setItemAsync(CLE, jeton);
}

export async function effacerJeton(): Promise<void> {
  await SecureStore.deleteItemAsync(CLE);
}
