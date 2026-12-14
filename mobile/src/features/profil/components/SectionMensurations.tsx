/** Bloc des tailles et de la pointure */

import { Text, View } from "react-native";

import { SelecteurProfil, type OptionSelecteur } from "@/features/profil/components/SelecteurProfil";
import { useTheme } from "@/theme/useTheme";
import { creerStylesProfil } from "../styles/profil.styles";

const OPTIONS_HAUT: OptionSelecteur[] = [
  { valeur: "", libelle: "Non renseigné" },
  ...["XS", "S", "M", "L", "XL", "XXL"].map((taille) => ({
    valeur: taille,
    libelle: taille,
  })),
];

const OPTIONS_BAS: OptionSelecteur[] = [
  { valeur: "", libelle: "Non renseigné" },
  ...[34, 36, 38, 40, 42, 44, 46, 48, 50, 52].map((taille) => ({
    valeur: String(taille),
    libelle: String(taille),
  })),
];

const OPTIONS_POINTURE: OptionSelecteur[] = [
  { valeur: "", libelle: "Non renseigné" },
  ...Array.from({ length: 12 }, (_, index) => String(index + 35)).map((taille) => ({
    valeur: taille,
    libelle: taille,
  })),
];

type Props = {
  haut: string;
  bas: string;
  pointure: string;
  onChangeHaut: (valeur: string) => void;
  onChangeBas: (valeur: string) => void;
  onChangePointure: (valeur: string) => void;
};

export function SectionMensurations({
  haut,
  bas,
  pointure,
  onChangeHaut,
  onChangeBas,
  onChangePointure,
}: Props) {
  const { couleurs, familles } = useTheme();
  const styles = creerStylesProfil(couleurs, familles);

  return (
    <View style={styles.sectionProfil}>
      <Text style={[styles.titreSectionProfil, { fontFamily: familles.titre }]}>Mensurations</Text>
      <View style={styles.grilleMensurations}>
        <SelecteurProfil label="Hauts" valeur={haut} options={OPTIONS_HAUT} onChange={onChangeHaut} />
        <SelecteurProfil label="Bas" valeur={bas} options={OPTIONS_BAS} onChange={onChangeBas} />
        <SelecteurProfil label="Pointure" valeur={pointure} options={OPTIONS_POINTURE} onChange={onChangePointure} />
      </View>
    </View>
  );
}
