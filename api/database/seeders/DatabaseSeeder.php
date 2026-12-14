<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/** Enchaine les seeders dans l ordre ou ils doivent tourner */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            CategorieSeeder::class,
            // Apres les categories : le compte de demonstration les retrouve par leur nom
            DemoSeeder::class,
        ]);

        $this->command->info('Categories de vetements installees.');
    }
}
