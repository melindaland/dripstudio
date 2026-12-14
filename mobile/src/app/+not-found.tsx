/** Page affichee quand une URL ne correspond a aucune route */

import { router } from "expo-router";

import { EcranErreur } from "@/components/feedback/EcranErreur";

export default function PageIntrouvable() {
  return (
    <EcranErreur
      titre="Cette page n’existe pas"
      description="Le lien a peut-être changé. Retournez à l’accueil pour continuer."
      actionPrincipale={{
        libelle: "Retour à l’accueil",
        onPress: () => router.replace("/"),
      }}
    />
  );
}
