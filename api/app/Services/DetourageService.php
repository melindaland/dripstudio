<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Détoure la photo d'un vêtement en appelant rembg
 *
 * rembg tourne en service permanent sur la machine, lancé par
 * rembg
 */
class DetourageService
{
    /**
     * Part des pixel de li'mage quu sont opaques : en dessous de 3% ou de dessus de 97% le detiurage est considéré comme abérant
     */
    private const MINIMUM = 0.03;
    private const MAXIMUM = 0.97;

    /**
     * Renvoie le PNG détouré, ou null si le détourage a échoué
     */
    public function pour(string $cheminAbsolu): ?string
    {
        $reduite = $this->reduire($cheminAbsolu);

        if ($reduite === null) {
            return null;
        }

        $png = $this->appeler($reduite);

        if ($png === null) {
            return null;
        }

        if (!$this->estPlausible($png)) {
            return null;
        }

        // Si le recadrage echoue, on garde l image entiere plutot
        // que de perdre un detourage par ailleurs correct
        return $this->recadrer($png) ?? $png;
    }

    // 1. Préparer l'image

    /**
     * Réduit la photo avant l'envoi
     */
    private function reduire(string $cheminAbsolu): ?string
    {
        if (!is_readable($cheminAbsolu)) {
            Log::warning('Detourage : fichier illisible', ['chemin' => $cheminAbsolu]);
            return null;
        }

        $image = @imagecreatefromstring((string) file_get_contents($cheminAbsolu));

        if ($image === false) {
            Log::warning('Detourage : image non decodable', ['chemin' => $cheminAbsolu]);
            return null;
        }

        $maximum = (int) config('services.detourage.largeur_max');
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
        imagejpeg($aEnvoyer, null, 90);
        $binaire = (string) ob_get_clean();

        if ($copie !== null && $copie !== false) {
            imagedestroy($copie);
        }
        imagedestroy($image);

        return $binaire;
    }

    // 2. Appeler rembg

    private function appeler(string $jpeg): ?string
    {
        try {
            $reponse = Http::timeout((int) config('services.detourage.timeout'))
                ->attach('file', $jpeg, 'vetement.jpg')
                ->post(config('services.detourage.url'), [
                    'model' => config('services.detourage.model'),
                ]);

            if ($reponse->failed()) {
                Log::warning('Detourage : rembg a refuse', [
                    'statut' => $reponse->status(),
                    'corps'  => mb_substr($reponse->body(), 0, 200),
                ]);
                return null;
            }

            return $reponse->body();
        } catch (\Throwable $e) {
            /**
             * Cas le plus fréquent en développement : le service rembg
             * n'est pas lancé. Le message doit le dire franchement,
             * sinon on cherche une heure du côté de Laravel
             */
            Log::warning('Detourage : rembg injoignable, est il lance ?', [
                'url'     => config('services.detourage.url'),
                'message' => $e->getMessage(),
            ]);
            return null;
        }
    }

    // 3. Recadrer

    /**
     * Supprime la marge transparente autour du vetement
     *
     * rembg renvoie une image au cadrage de la photo d origine : un
     * pull photographie de loin garde une large bordure vide. Deux
     * pieces cadrees differemment paraitraient alors de tailles tres
     * differentes une fois posees cote a cote dans une tenue
     *
     */
    private function recadrer(string $png): ?string
    {
        $image = @imagecreatefromstring($png);

        if ($image === false) {
            return null;
        }

        $cadre = $this->cadreEncre($image);
        $recadree = $cadre === null ? false : @imagecrop($image, $cadre);
        imagedestroy($image);

        if ($recadree === false) {
            Log::warning('Detourage : recadrage impossible, image entiere conservee');
            return null;
        }

        // Sans ces deux lignes, imagepng aplatit la transparence
        imagealphablending($recadree, false);
        imagesavealpha($recadree, true);

        ob_start();
        imagepng($recadree, null, 6);
        $binaire = (string) ob_get_clean();

        imagedestroy($recadree);

        return $binaire;
    }

    /**
     * Rectangle occupe par le vetement, marges transparentes exclues
     *
     * imagecropauto ne recadre pas les PNG de rembg : leurs bords ne
     * sont pas parfaitement transparents. On cherche donc les pixels
     * nettement opaques, en sautant quelques pixels a chaque pas pour
     * rester rapide
     *
     * @return array{x: int, y: int, width: int, height: int}|null
     */
    private function cadreEncre(\GdImage $image): ?array
    {
        $largeur = imagesx($image);
        $hauteur = imagesy($image);
        $pas = max(1, intdiv(max($largeur, $hauteur), 256));

        $minX = $largeur;
        $minY = $hauteur;
        $maxX = -1;
        $maxY = -1;

        for ($y = 0; $y < $hauteur; $y += $pas) {
            for ($x = 0; $x < $largeur; $x += $pas) {
                // Pour GD, 127 est transparent et 0 opaque
                $alpha = (imagecolorat($image, $x, $y) >> 24) & 0x7F;

                if ($alpha < 112) {
                    $minX = min($minX, $x);
                    $maxX = max($maxX, $x);
                    $minY = min($minY, $y);
                    $maxY = max($maxY, $y);
                }
            }
        }

        if ($maxX < 0) {
            return null;
        }

        // Un pas de marge, pour ne pas rogner le bord du vetement
        $minX = max(0, $minX - $pas);
        $minY = max(0, $minY - $pas);
        $maxX = min($largeur - 1, $maxX + $pas);
        $maxY = min($hauteur - 1, $maxY + $pas);

        return [
            'x' => $minX,
            'y' => $minY,
            'width' => $maxX - $minX + 1,
            'height' => $maxY - $minY + 1,
        ];
    }

    // 4. Vérifier le résultat

    /**
     * Refuse un détourage aberrant plutôt que d'abîmer la photo
     *
     */
    private function estPlausible(string $png): bool
    {
        $image = @imagecreatefromstring($png);

        if ($image === false) {
            Log::warning('Detourage : reponse illisible, ce n est pas une image');
            return false;
        }

        $largeur = imagesx($image);
        $hauteur = imagesy($image);

        $pas = max(1, (int) floor(min($largeur, $hauteur) / 120));

        $total = 0;
        $opaques = 0;

        for ($y = 0; $y < $hauteur; $y += $pas) {
            for ($x = 0; $x < $largeur; $x += $pas) {
                // GD range la transparence de 0 opaque à 127 invisible
                $alpha = (imagecolorat($image, $x, $y) >> 24) & 0x7F;
                $total++;

                if ($alpha < 32) {
                    $opaques++;
                }
            }
        }

        imagedestroy($image);

        $proportion = $total > 0 ? $opaques / $total : 0.0;
        $plausible = $proportion >= self::MINIMUM && $proportion <= self::MAXIMUM;

        if (!$plausible) {
            Log::warning('Detourage : resultat aberrant, photo d origine conservee', [
                'proportion_opaque' => round($proportion, 3),
            ]);
        }

        return $plausible;
    }
}
