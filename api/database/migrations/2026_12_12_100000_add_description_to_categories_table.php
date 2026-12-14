<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Ajoute une définition courte à chaque catégorie
 *
 * Cette description est envoyée au modèle de reconnaissance en même
 * temps que le nom. Sans elle, le modèle doit deviner ce que « Gilet »
 * veut dire, et il se trompe
 */

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->string('description', 200)->nullable()->after('nom');
        });
    }

    public function down(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->dropColumn('description');
        });
    }
};
