/**
 * Palettes claire et sombre de DripStudio
 */

export type Palette = {
  fond: string;
  surface: string;
  surface2: string;
  sauge: string;
  lime: string;
  surLime: string;
  surLimeDoux: string;

  texte: string;
  texteSecondaire: string;
  ongletInactif: string;
  bordure: string;

  lien: string;
  oliveMarque: string;
  danger: string;

  boutonFond: string;
  boutonTexte: string;
  boutonIcone: string;

  /**
   * Famille du bloc d'en tete, qui reste encre dans les deux apparences
   */
  encre: string;
  surEncre: string;
  surEncreDoux: string;
  surfaceSurEncre: string;
  bordureSurEncre: string;
};

export const clair: Palette = {
  fond: "#F4F6EF",
  surface: "#FFFFFF",
  surface2: "#EFF1E9",
  sauge: "#DCE5CE",
  lime: "#C9EA6B",
  surLime: "#141613",
  surLimeDoux: "#2B3415",

  texte: "#141613",
  texteSecondaire: "#4C5049",
  ongletInactif: "#5F645C",
  bordure: "#E3E6DC",

  lien: "#4A5733",
  oliveMarque: "#5C6B3C",
  danger: "#9A3B1F",

  boutonFond: "#141613",
  boutonTexte: "#F4F6EF",
  boutonIcone: "#C9EA6B",

  encre: "#141613",
  surEncre: "#F2F4EC",
  surEncreDoux: "#A8AEA0",
  surfaceSurEncre: "#2B3029",
  bordureSurEncre: "#343930",
};

export const sombre: Palette = {
  fond: "#121410",
  surface: "#1C1F1A",
  surface2: "#262A23",
  sauge: "#343D2B",
  lime: "#C9EA6B",
  surLime: "#141613",
  surLimeDoux: "#2B3415",

  texte: "#F2F4EC",
  texteSecondaire: "#A8AEA0",
  ongletInactif: "#8A9080",
  bordure: "#343930",

  lien: "#C9EA6B",
  oliveMarque: "#C9EA6B",
  danger: "#E89A72",

  boutonFond: "#C9EA6B",
  boutonTexte: "#141613",
  boutonIcone: "#141613",

  encre: "#141613",
  surEncre: "#F2F4EC",
  surEncreDoux: "#A8AEA0",
  surfaceSurEncre: "#2B3029",
  bordureSurEncre: "#343930",
};
