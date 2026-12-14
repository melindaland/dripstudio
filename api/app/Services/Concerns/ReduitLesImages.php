<?php

/** Reduction d une photo avant envoi a un service externe */

namespace App\Services\Concerns;

use GdImage;

trait ReduitLesImages
{
    /**
     * Encode l image en JPEG, en la reduisant si son plus grand cote
     * depasse le maximum
     *
     * L image d origine n est jamais detruite : seule la copie reduite,
     * creee ici, est liberee. A l appelant de disposer de la sienne
     */
    private function jpegReduit(GdImage $image, int $maximum, int $qualite): string
    {
        $plusGrandCote = max(imagesx($image), imagesy($image));
        $aEnvoyer = $image;
        $copie = null;

        if ($plusGrandCote > $maximum) {
            $reduction = $maximum / $plusGrandCote;
            $copie = imagescale(
                $image,
                (int) round(imagesx($image) * $reduction),
                (int) round(imagesy($image) * $reduction),
            );

            if ($copie !== false) {
                $aEnvoyer = $copie;
            }
        }

        ob_start();
        imagejpeg($aEnvoyer, null, $qualite);
        $binaire = (string) ob_get_clean();

        if ($copie !== null && $copie !== false) {
            imagedestroy($copie);
        }

        return $binaire;
    }
}
