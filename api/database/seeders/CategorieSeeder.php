<?php

namespace Database\Seeders;

use App\Models\Categorie;
use Illuminate\Database\Seeder;

/**
 * Référentiel des catégories de vêtements
 *
 * Chaque ligne encode les décisions exploitées par l'algorithme :
 *   emplacement  quelle zone du corps la pièce occupe
 *   couche       ordre de superposition, 1 = peau, 3 = extérieur
 *   obligatoire  une tenue sans pièce de cet emplacement est invalide
 *
 * La description n'est pas décorative : elle est envoyée au modèle de
 * reconnaissance pour lever les ambiguïtés entre catégories proches
 */
class CategorieSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            // nom, description, emplacement, secondaire, couche, obligatoire, tmin, tmax

            // ── Haut du corps, première couche ──
            ['T-shirt manches courtes', 'Haut léger à manches courtes, col rond ou V', 'haut', null, 1, true, 15, 40],
            ['T-shirt manches longues', 'Haut léger à manches longues, sans boutons ni col chemise', 'haut', null, 1, true, 8, 22],
            ['Débardeur', 'Haut sans manches, bretelles larges ou fines', 'haut', null, 1, true, 20, 45],
            ['Chemise', 'Haut boutonné sur toute la longueur, avec col rigide et poignets', 'haut', null, 1, true, 10, 30],
            ['Blouse', 'Haut féminin fluide, souvent sans col rigide', 'haut', null, 1, true, 12, 30],
            ['Polo', 'Haut en maille avec petit col et deux ou trois boutons', 'haut', null, 1, true, 15, 35],
            ['Robe', 'Pièce unique couvrant le haut et le bas du corps', 'haut', 'bas', 1, true, 15, 35],

            // ── Haut du corps, deuxième couche ──
            ['Pull', 'Tricot épais fermé, enfilé par la tête', 'haut', null, 2, true, -5, 18],
            ['Sweat', 'Haut molletonné en coton, parfois à capuche', 'haut', null, 2, true, 0, 18],
            ['Cardigan', 'Tricot ouvert devant, boutonné ou zippé, avec ou sans manches', 'haut', null, 2, true, 5, 20],

            // ── Bas du corps ──
            ['Jean', 'Pantalon en denim', 'bas', null, 1, true, -5, 28],
            ['Pantalon', 'Pantalon en tissu autre que le denim, chino inclus', 'bas', null, 1, true, -5, 28],
            ['Short', 'Bas s arrêtant au-dessus du genou', 'bas', null, 1, true, 20, 45],
            ['Jupe', 'Bas sans séparation entre les jambes', 'bas', null, 1, true, 15, 35],
            ['Legging', 'Bas moulant en matière extensible', 'bas', null, 1, true, 0, 20],

            // ── Couche extérieure ──
            ['Manteau', 'Veste longue et chaude, en laine ou tissu épais', 'exterieur', null, 3, false, -10, 12],
            ['Doudoune', 'Veste matelassée et rembourrée, aspect gonflé', 'exterieur', null, 3, false, -15, 8],
            ['Imperméable', 'Veste en matière déperlante contre la pluie', 'exterieur', null, 3, false, 0, 20],
            ['Veste', 'Veste légère, en jean, cuir ou toile', 'exterieur', null, 3, false, 8, 22],
            ['Blazer', 'Veste structurée de costume, avec revers', 'exterieur', null, 3, false, 10, 25],
            ['Trench', 'Imperméable long et ceinturé, style gabardine', 'exterieur', null, 3, false, 5, 18],

            // ── Chaussures ──
            ['Baskets', 'Chaussures de sport ou de ville à semelle souple', 'pieds', null, 1, true, -5, 35],
            ['Bottines', 'Chaussures montant jusqu à la cheville', 'pieds', null, 1, true, -5, 20],
            ['Bottes', 'Chaussures montant au mollet ou au genou', 'pieds', null, 1, true, -10, 12],
            ['Sandales', 'Chaussures ouvertes laissant le pied visible', 'pieds', null, 1, true, 20, 45],
            ['Mocassins', 'Chaussures plates fermées, sans lacets', 'pieds', null, 1, true, 10, 30],
            ['Escarpins', 'Chaussures fermées à talon', 'pieds', null, 1, true, 10, 30],

            // ── Accessoires ──
            ['Écharpe', 'Bande de tissu portée autour du cou', 'accessoire', null, 3, false, -10, 12],
            ['Bonnet', 'Couvre-chef chaud en maille', 'accessoire', null, 3, false, -10, 8],
            ['Gants', 'Protection des mains', 'accessoire', null, 3, false, -10, 8],
            ['Casquette', 'Couvre-chef à visière', 'accessoire', null, 3, false, 15, 45],
            ['Sac', 'Sac à main, à dos ou bandoulière', 'accessoire', null, 3, false, -10, 45],
            ['Ceinture', 'Lanière portée à la taille', 'accessoire', null, 3, false, -10, 45],
        ];

        foreach ($categories as [$nom, $description, $emplacement, $secondaire, $couche, $obligatoire, $tmin, $tmax]) {
            Categorie::updateOrCreate(
                ['nom' => $nom],
                [
                    'description' => $description,
                    'emplacement' => $emplacement,
                    'emplacement_secondaire' => $secondaire,
                    'couche' => $couche,
                    'obligatoire' => $obligatoire,
                    'temp_min_defaut' => $tmin,
                    'temp_max_defaut' => $tmax,
                ]
            );
        }

        // Les anciennes catégories ambiguës ou redondantes
        Categorie::whereIn('nom', ['T-shirt', 'Chino', 'Gilet'])->delete();

        $this->command->info(count($categories) . ' categories enregistrees');
    }
}
