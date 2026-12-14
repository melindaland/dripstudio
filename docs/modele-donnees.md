# Modèle de données

## Schéma

```mermaid
erDiagram
    USERS ||--o| PROFILS : "a un"
    USERS ||--o{ VETEMENTS : "possède"
    USERS ||--o{ TENUES : "compose"
    CATEGORIES ||--o{ VETEMENTS : "classe"
    VETEMENTS ||--o{ IMAGES_VETEMENTS : "illustré par"
    VETEMENTS }o--o{ TENUES : "VETEMENTS_TENUES"
    TENUES ||--o{ PORTS : "porté le"
```

Les cardinalités, en toutes lettres :

| Association | Lecture |
| --- | --- |
| `users` – `profils` | Un compte a au plus un profil, créé à la première utilisation |
| `users` – `vetements` | Un compte possède de zéro à n vêtements, un vêtement appartient à un seul compte |
| `categories` – `vetements` | Un vêtement appartient à exactement une catégorie, une catégorie classe de zéro à n vêtements |
| `vetements` – `images_vetements` | Un vêtement a une ou plusieurs photos, chaque photo se rapporte à un seul vêtement |
| `vetements` – `tenues` | Une tenue contient plusieurs vêtements, un vêtement figure dans plusieurs tenues. La table `vetements_tenues` porte l'ordre d'empilement |
| `tenues` – `ports` | Une tenue peut avoir été portée zéro ou plusieurs fois, un port concerne une seule tenue |

## Tables métier

### `users`

| Colonne | Type | Contrainte | Rôle |
| --- | --- | --- | --- |
| `id` | BIGINT UNSIGNED | PK, auto | |
| `name` | VARCHAR(255) | | Nom affiché |
| `email` | VARCHAR(255) | UNIQUE | Identifiant de connexion |
| `email_verified_at` | TIMESTAMP | NULL | Non utilisé, livré par Laravel |
| `password` | VARCHAR(255) | | Haché par le cast `hashed` du modèle |
| `remember_token` | VARCHAR(100) | NULL | Non utilisé : l'API travaille par jetons |
| `created_at`, `updated_at` | TIMESTAMP | NULL | |

### `profils`

| Colonne | Type | Contrainte | Rôle |
| --- | --- | --- | --- |
| `id` | BIGINT UNSIGNED | PK, auto | |
| `user_id` | BIGINT UNSIGNED | FK → `users`, ON DELETE CASCADE | |
| `pseudo` | VARCHAR(50) | NULL | |
| `taille_haut` | VARCHAR(10) | NULL | S, M, L… |
| `taille_bas` | VARCHAR(10) | NULL | |
| `pointure` | TINYINT UNSIGNED | NULL | |
| `ville_defaut` | VARCHAR(100) | NULL | Affichée sur l'accueil |
| `latitude` | DECIMAL(10,7) | NULL | Dernière position connue |
| `longitude` | DECIMAL(10,7) | NULL | Permet d'appeler la météo même GPS coupé |

### `categories`

Référentiel fermé, alimenté par `CategorieSeeder`. Porte les règles exploitées par
l'algorithme de composition.

| Colonne | Type | Contrainte | Rôle |
| --- | --- | --- | --- |
| `id` | BIGINT UNSIGNED | PK, auto | |
| `nom` | VARCHAR(50) | UNIQUE | « Chemise », « Jean », « Manteau »… |
| `description` | VARCHAR(200) | NULL | Envoyée au modèle de reconnaissance pour lever les ambiguïtés |
| `emplacement` | ENUM | `haut`, `bas`, `pieds`, `exterieur`, `accessoire` | Zone du corps couverte |
| `emplacement_secondaire` | ENUM | NULL, mêmes valeurs | Une robe occupe le haut **et** le bas |
| `couche` | TINYINT UNSIGNED | défaut 1 | 1 = au contact de la peau, 3 = extérieur. Donne l'ordre d'empilement |
| `obligatoire` | BOOLEAN | défaut false | Une tenue sans pièce de cet emplacement est invalide |
| `temp_min_defaut` | SMALLINT | défaut -10 | Préremplit le formulaire d'ajout |
| `temp_max_defaut` | SMALLINT | défaut 40 | |

Index sur `emplacement`.

### `vetements`

| Colonne | Type | Contrainte | Rôle |
| --- | --- | --- | --- |
| `id` | BIGINT UNSIGNED | PK, auto | |
| `user_id` | BIGINT UNSIGNED | FK → `users`, CASCADE | |
| `categorie_id` | BIGINT UNSIGNED | FK → `categories`, ON DELETE RESTRICT | Une catégorie utilisée ne peut pas être supprimée |
| `nom` | VARCHAR(100) | | |
| `couleur_hex` | CHAR(7) | NULL | `#3F334D` |
| `motif` | VARCHAR(50) | NULL | uni, rayé, imprimé… |
| `temp_min` | SMALLINT | défaut -10 | Plage d'usage, en degrés Celsius |
| `temp_max` | SMALLINT | défaut 40 | |
| `impermeable` | BOOLEAN | défaut false | Privilégié quand la pluie est annoncée |
| `coupe_vent` | BOOLEAN | défaut false | Privilégié au-delà de 30 km/h |
| `nb_ports` | INT UNSIGNED | défaut 0 | Compteur, incrémenté à chaque port |
| `derniere_fois_porte` | DATE | NULL | Clé de tri de l'algorithme éco-responsable |
| `deleted_at` | TIMESTAMP | NULL | Suppression douce |

Index sur `user_id, categorie_id`, sur `temp_min, temp_max`, et sur `derniere_fois_porte`.

### `images_vetements`

Un même vêtement a plusieurs versions de la même photo.

| Colonne | Type | Contrainte | Rôle |
| --- | --- | --- | --- |
| `id` | BIGINT UNSIGNED | PK, auto | |
| `vetement_id` | BIGINT UNSIGNED | FK → `vetements`, CASCADE | |
| `chemin_fichier` | VARCHAR(500) | | Chemin relatif sur le disque privé |
| `type` | ENUM | `originale`, `detouree`, `vignette`, défaut `originale` | |

Index sur `vetement_id, type`. L'URL complète n'est jamais stockée : elle est
calculée à la volée par le modèle.

### `tenues`

| Colonne | Type | Contrainte | Rôle |
| --- | --- | --- | --- |
| `id` | BIGINT UNSIGNED | PK, auto | |
| `user_id` | BIGINT UNSIGNED | FK → `users`, CASCADE | |
| `nom` | VARCHAR(100) | NULL | Sans nom, l'application affiche les deux premières pièces |
| `temperature_generation` | DECIMAL(4,1) | NULL | Contexte météo au moment de la composition |
| `description_meteo` | VARCHAR(100) | NULL | |
| `est_favori` | BOOLEAN | défaut false | |
| `deleted_at` | TIMESTAMP | NULL | Suppression douce |

Index sur `user_id, est_favori`.

### `vetements_tenues`

Table de liaison de l'association N–N, porteuse de l'ordre d'empilement visuel.

| Colonne | Type | Contrainte |
| --- | --- | --- |
| `tenue_id` | BIGINT UNSIGNED | PK composite, FK → `tenues`, CASCADE |
| `vetement_id` | BIGINT UNSIGNED | PK composite, FK → `vetements`, CASCADE |
| `ordre_affichage` | TINYINT UNSIGNED | défaut 1 |

La clé primaire composite garantit qu'une pièce ne figure pas deux fois dans la
même tenue.

### `ports`

Historique réel des tenues portées. Alimente `nb_ports` et `derniere_fois_porte`.

| Colonne | Type | Contrainte | Rôle |
| --- | --- | --- | --- |
| `id` | BIGINT UNSIGNED | PK, auto | |
| `tenue_id` | BIGINT UNSIGNED | FK → `tenues`, CASCADE | |
| `date_portee` | DATE | | Un seul port par tenue et par jour |
| `temperature_reelle` | DECIMAL(4,1) | NULL | Permet de voir qu'une tenue prévue pour 15 °C a été portée par 5 °C |

Index sur `date_portee`.

## Règles transverses

- **Suppression douce** sur `vetements` et `tenues` : retirer une pièce du dressing
  ne doit pas effacer l'historique des tenues qui la contenaient.
- **Cascades** : supprimer un compte emporte son profil, ses vêtements et ses
  tenues. Supprimer un vêtement emporte ses photos et ses liens vers les tenues.
- **Restriction** : `categorie_id` est en `RESTRICT`, pour qu'une catégorie du
  référentiel ne disparaisse pas sous les vêtements qui s'y rattachent.
- **Unicité** : `users.email`, `categories.nom`, et la paire
  `(tenue_id, vetement_id)`.
- **Filtre par compte** : le trait `AppartientAUtilisateur` pose une portée
  globale sur `Vetement`, `Tenue` et `Profil`, qui restreint toute requête à
  l'utilisatrice connectée. En ligne de commande, où personne n'est connecté, le
  filtre ne s'applique pas : les seeders voient toute la table, ce qui est le
  comportement attendu.
- **Pas de doublon de tenue** : avant d'enregistrer, l'API cherche une tenue
  composée exactement des mêmes pièces et la renvoie au lieu d'en créer une
  seconde. L'ordre d'empilement n'entre pas dans la comparaison.

## Tables techniques de Laravel

| Table | Rôle |
| --- | --- |
| `personal_access_tokens` | Jetons Sanctum, un par connexion, valables 7 jours |
| `cache`, `cache_locks` | Cache applicatif et compteurs du limiteur de débit |
| `migrations` | Suivi des migrations déjà jouées |

Les tables que Laravel livre d'ordinaire et que le projet ne crée pas :
`sessions` et `password_reset_tokens`, puisque l'API travaille par jetons, et
`jobs`, `job_batches`, `failed_jobs`, puisqu'il n'y a aucun traitement
asynchrone. `SESSION_DRIVER` vaut donc `file` et `QUEUE_CONNECTION` vaut `sync`.

Tout le schéma tient dans **une seule migration**,
`database/migrations/0001_01_01_000000_create_schema.php`, qui crée les tables
dans l'ordre de leurs clés étrangères.

## Comptes MySQL

| Compte | Rôle | Droits sur `dripstudio.*` uniquement |
| --- | --- | --- |
| `web-user` | Fait tourner l'API | `SELECT, INSERT, UPDATE, DELETE` |
| `dripstudio_admin` | Migrations et seeders | `SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES, DROP` |

Aucun des deux n'a de droit global (`*.*`) ni `GRANT OPTION`. `web-user` a besoin
de `DELETE` pour la déconnexion, le cache, le limiteur de débit et le remplacement
des photos : ce droit supprime des lignes, jamais une table. Les deux comptes sont
créés par `api/database/sql/comptes.sql`.
