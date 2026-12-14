<?php

/** Regles de validation d une photo envoyee, partagees par les trois points d envoi */

namespace App\Support;

final class ReglesPhoto
{
    /**
     * Taille maximale acceptee, en kilo-octets
     *
     * 8 Mo : une photo de telephone recente depasse rarement cette taille,
     * et au-dela l envoi devient trop lent sur un reseau local
     */
    public const TAILLE_MAX_KO = 8192;

    /**
     * mimetypes verifie le type reel du fichier, pas son extension
     * heic et heif sont les formats par defaut des iPhone
     */
    public const TYPES = 'image/jpeg,image/png,image/webp,image/heic,image/heif';

    /**
     * Les regles completes pour le champ photo
     *
     * $presence vaut required a l ajout et au scan, sometimes a la
     * modification, ou la photo est facultative
     *
     * @return list<string>
     */
    public static function pour(string $presence): array
    {
        return [
            $presence,
            'file',
            'mimetypes:' . self::TYPES,
            'max:' . self::TAILLE_MAX_KO,
        ];
    }
}
