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

  texte: string;
  texteSecondaire: string;
  ongletInactif: string;
  bordure: string;

  lien: string;
  oliveMarque: string;

  boutonFond: string;
  boutonTexte: string;
  boutonIcone: string;
};

export const clair: Palette = {
  fond: "#F4F6EF",
  surface: "#FFFFFF",
  surface2: "#EFF1E9",
  sauge: "#DCE5CE",
  lime: "#C9EA6B",
  surLime: "#141613",

  texte: "#141613",
  texteSecondaire: "#4C5049",
  ongletInactif: "#5F645C",
  bordure: "#E3E6DC",

  lien: "#4A5733",
  oliveMarque: "#5C6B3C",

  boutonFond: "#141613",
  boutonTexte: "#F4F6EF",
  boutonIcone: "#C9EA6B",
};

export const sombre: Palette = {
  fond: "#121410",
  surface: "#1C1F1A",
  surface2: "#262A23",
  sauge: "#343D2B",
  lime: "#C9EA6B",
  surLime: "#141613",

  texte: "#F2F4EC",
  texteSecondaire: "#A8AEA0",
  ongletInactif: "#8A9080",
  bordure: "#343930",

  lien: "#C9EA6B",
  oliveMarque: "#C9EA6B",

  boutonFond: "#C9EA6B",
  boutonTexte: "#141613",
  boutonIcone: "#141613",
};
