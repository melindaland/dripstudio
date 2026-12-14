/** Selecteur a defilement pour une taille ou une pointure */

import { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Check, NavArrowDown } from "iconoir-react-native";

import { useTheme } from "@/theme/useTheme";
import { creerStylesProfil } from "../styles/profil.styles";

export type OptionSelecteur = {
  valeur: string;
  libelle: string;
};

type Props = {
  label: string;
  valeur: string;
  options: OptionSelecteur[];
  onChange: (valeur: string) => void;
};

export function SelecteurProfil({ label, valeur, options, onChange }: Props) {
  const { couleurs, familles } = useTheme();
  const styles = creerStylesProfil(couleurs, familles);
  const [ouvert, setOuvert] = useState(false);

  const optionsAffichees = useMemo(() => {
    if (!valeur || options.some((option) => option.valeur === valeur)) {
      return options;
    }

    return [
      { valeur, libelle: valeur + " · valeur enregistrée" },
      ...options,
    ];
  }, [options, valeur]);

  const libelleChoisi =
    optionsAffichees.find((option) => option.valeur === valeur)?.libelle ??
    "Non renseigné";

  return (
    <View style={styles.champMensuration}>
      <Text style={[styles.libelleMensuration, { color: couleurs.texteSecondaire, fontFamily: familles.corpsGras }]}>
        {label}
      </Text>
      <Pressable
        onPress={() => setOuvert(true)}
        accessibilityRole="button"
        accessibilityLabel={label + " : " + libelleChoisi}
        accessibilityHint="Ouvre la liste des choix"
        style={[
          styles.selecteurMensuration,
          { backgroundColor: couleurs.surface, borderColor: couleurs.bordure },
        ]}
      >
        <Text
          numberOfLines={1}
          style={[styles.texteSelecteur, { color: couleurs.texte, fontFamily: familles.corps }]}
        >
          {libelleChoisi}
        </Text>
        <NavArrowDown width={17} height={17} color={couleurs.texteSecondaire} strokeWidth={1.8} />
      </Pressable>

      <Modal
        visible={ouvert}
        transparent
        animationType="slide"
        onRequestClose={() => setOuvert(false)}
      >
        <View style={styles.voileSelecteur}>
          <Pressable
            onPress={() => setOuvert(false)}
            accessibilityRole="button"
            accessibilityLabel="Fermer la liste"
            style={StyleSheet.absoluteFill}
          />
          <View
            style={[
              styles.feuilleSelecteur,
              { backgroundColor: couleurs.surface, borderColor: couleurs.bordure },
            ]}
          >
            <View style={styles.enteteSelecteur}>
              <Text style={[styles.titreSelecteur, { color: couleurs.texte, fontFamily: familles.titre }]}>
                {label}
              </Text>
              <Pressable onPress={() => setOuvert(false)} accessibilityRole="button">
                <Text style={[styles.fermerSelecteur, { color: couleurs.lien, fontFamily: familles.corpsGras }]}>
                  Fermer
                </Text>
              </Pressable>
            </View>

            <ScrollView style={styles.listeSelecteur} keyboardShouldPersistTaps="handled">
              {optionsAffichees.map((option) => {
                const selectionnee = option.valeur === valeur;
                return (
                  <Pressable
                    key={option.valeur || "non-renseigne"}
                    onPress={() => {
                      onChange(option.valeur);
                      setOuvert(false);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: selectionnee }}
                    style={[
                      styles.optionSelecteur,
                      { borderBottomColor: couleurs.bordure },
                      selectionnee && { backgroundColor: couleurs.surface2 },
                    ]}
                  >
                    <Text style={[styles.texteOptionSelecteur, { color: couleurs.texte, fontFamily: familles.corps }]}>
                      {option.libelle}
                    </Text>
                    {selectionnee ? (
                      <Check width={19} height={19} color={couleurs.lien} strokeWidth={1.8} />
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
