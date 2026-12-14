<?php

/** Schema complet de DripStudio : toutes les tables, dans leur ordre de dependance */

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Une seule migration pour toute la base
 *
 * Les tables sont creees dans l ordre de leurs cles etrangeres : les
 * comptes et le referentiel des categories d abord, puis les vetements,
 * puis les tenues qui les assemblent
 *
 * Les tables livrees par Laravel dont le projet ne se sert pas ne sont
 * pas creees : ni files d attente, ni sessions, ni reinitialisation de
 * mot de passe. L API travaille par jetons et n a aucun traitement
 * asynchrone
 */
return new class extends Migration
{
    public function up(): void
    {
        // Comptes

        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            $table->timestamps();
        });

        // Jetons d API, crees par Sanctum a chaque connexion
        Schema::create('personal_access_tokens', function (Blueprint $table) {
            $table->id();
            $table->morphs('tokenable');
            $table->text('name');
            $table->string('token', 64)->unique();
            $table->text('abilities')->nullable();
            $table->timestamp('last_used_at')->nullable();
            $table->timestamp('expires_at')->nullable()->index();
            $table->timestamps();
        });

        // Cache applicatif, et compteurs du limiteur de debit
        Schema::create('cache', function (Blueprint $table) {
            $table->string('key')->primary();
            $table->mediumText('value');
            $table->bigInteger('expiration')->index();
        });

        Schema::create('cache_locks', function (Blueprint $table) {
            $table->string('key')->primary();
            $table->string('owner');
            $table->bigInteger('expiration')->index();
        });

        /**
         * Configuration locale : mensurations et localisation
         *
         * latitude et longitude memorisent la derniere position connue,
         * pour que l application propose tout de meme une tenue quand la
         * geolocalisation echoue au lancement
         */
        Schema::create('profils', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->default(1)->constrained()->cascadeOnDelete();

            $table->string('pseudo', 50)->nullable();
            $table->string('taille_haut', 10)->nullable();
            $table->string('taille_bas', 10)->nullable();
            $table->unsignedTinyInteger('pointure')->nullable();

            $table->string('ville_defaut', 100)->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();

            $table->timestamps();
        });

        /**
         * Referentiel des categories de vetements
         *
         * Il porte les regles exploitees par l algorithme de composition :
         * quelle zone du corps une piece occupe, si cette zone est
         * obligatoire, et dans quel ordre les pieces se superposent
         */
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 50)->unique();

            // Envoyee au modele de reconnaissance en meme temps que le nom :
            // sans elle, le modele doit deviner ce que « Gilet » veut dire
            $table->string('description', 200)->nullable();

            // Emplacement sur le corps. Determine les cases a remplir
            $table->enum('emplacement', ['haut', 'bas', 'pieds', 'exterieur', 'accessoire']);

            // Certaines pieces couvrent deux emplacements : une robe occupe
            // le haut ET le bas. L algorithme saute alors la case secondaire
            $table->enum('emplacement_secondaire', ['haut', 'bas', 'pieds', 'exterieur', 'accessoire'])
                  ->nullable();

            // Ordre de superposition : 1 = au contact de la peau, 3 = exterieur
            $table->unsignedTinyInteger('couche')->default(1);

            // Une tenue valide exige au moins une piece de cet emplacement
            $table->boolean('obligatoire')->default(false);

            // Plage de temperature de la categorie, en degres Celsius.
            // Prerremplit le formulaire d ajout
            $table->smallInteger('temp_min_defaut')->default(-10);
            $table->smallInteger('temp_max_defaut')->default(40);

            $table->timestamps();

            $table->index('emplacement');
        });

        /**
         * Un vetement physique de la garde-robe
         *
         * nb_ports et derniere_fois_porte servent a remettre en avant les
         * pieces oubliees, ce qui est le coeur de la demarche du projet
         */
        Schema::create('vetements', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')->default(1)->constrained()->cascadeOnDelete();

            // restrictOnDelete : une categorie utilisee ne doit pas
            // disparaitre sous les vetements qui s y rattachent
            $table->foreignId('categorie_id')->constrained('categories')->restrictOnDelete();

            $table->string('nom', 100);
            $table->char('couleur_hex', 7)->nullable();
            $table->string('motif', 50)->nullable();

            // Plage de temperature ou la piece est adaptee
            $table->smallInteger('temp_min')->default(-10);
            $table->smallInteger('temp_max')->default(40);

            $table->boolean('impermeable')->default(false);
            $table->boolean('coupe_vent')->default(false);

            $table->unsignedInteger('nb_ports')->default(0);
            $table->date('derniere_fois_porte')->nullable();

            $table->timestamps();

            // Supprimer un vetement ne doit pas effacer l historique des
            // tenues qui le contenaient
            $table->softDeletes();

            $table->index(['user_id', 'categorie_id']);
            $table->index(['temp_min', 'temp_max']);
            $table->index('derniere_fois_porte');
        });

        /**
         * Photos d un vetement, dans leurs differentes versions
         *
         * La photo brute prise au telephone, sa version detouree, et une
         * vignette : d ou la colonne type
         */
        Schema::create('images_vetements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vetement_id')->constrained('vetements')->cascadeOnDelete();

            // Chemin relatif sur le disque prive
            $table->string('chemin_fichier', 500);

            $table->enum('type', ['originale', 'detouree', 'vignette'])->default('originale');

            $table->timestamps();

            $table->index(['vetement_id', 'type']);
        });

        /** Une tenue est une composition de vetements */
        Schema::create('tenues', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->default(1)->constrained()->cascadeOnDelete();

            $table->string('nom', 100)->nullable();

            // Contexte meteo au moment de la generation, pour se souvenir
            // de la raison pour laquelle cette tenue a ete choisie
            $table->decimal('temperature_generation', 4, 1)->nullable();
            $table->string('description_meteo', 100)->nullable();

            $table->boolean('est_favori')->default(false);

            $table->timestamps();
            $table->softDeletes();

            $table->index(['user_id', 'est_favori']);
        });

        /**
         * Liaison N-N entre tenues et vetements
         *
         * Elle porte ordre_affichage, qui determine l empilement visuel.
         * La cle primaire composite empeche une piece de figurer deux fois
         * dans la meme tenue
         */
        Schema::create('vetements_tenues', function (Blueprint $table) {
            $table->foreignId('tenue_id')->constrained('tenues')->cascadeOnDelete();
            $table->foreignId('vetement_id')->constrained('vetements')->cascadeOnDelete();

            $table->unsignedTinyInteger('ordre_affichage')->default(1);

            $table->primary(['tenue_id', 'vetement_id']);
        });

        /**
         * Historique reel des tenues portees
         *
         * Alimente nb_ports et derniere_fois_porte sur vetements, et permet
         * de savoir qu une tenue calibree pour 15 degres a ete portee par 5
         */
        Schema::create('ports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenue_id')->constrained('tenues')->cascadeOnDelete();

            $table->date('date_portee');
            $table->decimal('temperature_reelle', 4, 1)->nullable();

            $table->timestamps();

            $table->index('date_portee');
        });
    }

    public function down(): void
    {
        // Ordre inverse de la creation : les tables qui referencent
        // partent avant celles qu elles referencent
        Schema::dropIfExists('ports');
        Schema::dropIfExists('vetements_tenues');
        Schema::dropIfExists('tenues');
        Schema::dropIfExists('images_vetements');
        Schema::dropIfExists('vetements');
        Schema::dropIfExists('categories');
        Schema::dropIfExists('profils');
        Schema::dropIfExists('cache_locks');
        Schema::dropIfExists('cache');
        Schema::dropIfExists('personal_access_tokens');
        Schema::dropIfExists('users');
    }
};
