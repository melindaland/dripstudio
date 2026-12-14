# DripStudio

Application mobile qui répertorie les vêtements d'une garde-robe et propose chaque
matin une tenue adaptée à la météo et à la température locales. À qualité météo
égale, l'algorithme privilégie les pièces les moins portées, pour ne pas toujours
sortir les trois mêmes.

Projet réalisé dans le cadre du cours de **Technologies web avancées**, UFR STGI, Master PSM.
**Mélinda ALAND** · Septembre 2026 → Décembre 2026

---

## Fonctionnalités

- **Dressing** : photographier un vêtement, le classer, le retrouver par catégorie,
  par emplacement sur le corps ou par recherche sur son nom.
- **Scan automatique** : la photo est envoyée à un modèle de reconnaissance qui
  préremplit la catégorie, la couleur et le motif.
- **Détourage** : la photo est détourée pour que les tenues s'affichent en collage
  sur fond uni, sans l'arrière-plan de la chambre.
- **Look du jour** : une tenue composée chaque matin à partir de la météo relevée
  à la position du téléphone, renouvelable à volonté.
- **Tenues** : enregistrer un look, le mettre en favori, noter qu'on l'a porté,
  le supprimer. Deux tenues faites des mêmes pièces ne sont jamais enregistrées
  deux fois.
- **Pièces oubliées** : les vêtements jamais portés, ou plus portés depuis deux
  mois, remontent sur l'accueil et sont privilégiés par l'algorithme.
- **Profil** : mensurations, ville par défaut, et compteurs du dressing.

## Stack technique

| Couche | Technologie |
| --- | --- |
| API | Laravel 13 (PHP 8.3+), REST, authentification par jetons Sanctum |
| Base de données | MySQL 5.7 ou 8, migrations et Eloquent |
| Application mobile | React Native 0.88 via Expo SDK 58, workflow managé |
| Navigation | expo-router, routes typées |
| État et cache réseau | TanStack Query |
| Capteurs | expo-image-picker (photos), expo-location (géolocalisation) |
| Stockage des photos | Disque privé Laravel, servi par une route authentifiée |
| Météo | Open-Meteo, sans clé d'API |
| Reconnaissance d'image | Gemini, appelé par l'API |
| Détourage | rembg, service local en Python |

## Structure du dépôt

```
dripstudio/
├── api/                    API Laravel
│   ├── app/                Modèles, contrôleurs, services, commandes artisan
│   ├── bootstrap/          Amorçage de Laravel et liste des providers
│   ├── config/             Configuration : base, disques, services externes
│   ├── database/           Migrations, seeders, script SQL des comptes, données de démo
│   ├── public/             Point d'entrée HTTP
│   ├── routes/             api.php pour l'API, web.php pour la seule route hors API
│   ├── storage/            Photos sur le disque privé, logs, caches
│   └── install.sh          Installation complète en une commande
├── mobile/                 Application Expo
│   ├── assets/             Icônes et image de démarrage
│   └── src/
│       ├── app/            Routes expo-router
│       ├── components/     Composants partagés entre fonctionnalités
│       ├── features/       Un dossier par fonctionnalité : accueil, dressing, tenues…
│       ├── services/       Client HTTP et aides pour les photos
│       ├── theme/          Palettes, polices, préférence clair/sombre
│       └── types/          Types partagés avec l'API
└── docs/                   Modèle de données et architecture
```

## Prérequis

- **PHP 8.3** ou supérieur (fourni par MAMP)
- **Composer 2**
- **Node.js 20** ou supérieur
- **MySQL 5.7 ou 8** (fourni par MAMP, ou toute autre installation)
- **Python 3** et **pip**, pour rembg
- L'application **Expo Go** sur un téléphone, ou un émulateur

Le téléphone et l'ordinateur doivent être sur le **même réseau Wi-Fi**.

## Installation

### 1. Récupérer le projet

```bash
git clone https://github.com/melindaland/dripstudio.git
cd dripstudio
```

### 2. L'API, en une commande

Démarrez MySQL (sous MAMP, le bouton **Start Servers**), puis :

```bash
cd api
bash install.sh
```

Le script pose **une seule question** : le compte d'administration de votre MySQL,
celui qui a le droit de créer des comptes. Sous MAMP, c'est le compte indiqué sur
la page **Open WebStart page**, section MySQL. Le script fait ensuite tout le reste :
dépendances, fichier `.env`, clé d'application, création de la base, création des
deux comptes MySQL de l'application avec des mots de passe aléatoires, migrations,
données de référence et compte de démonstration.

<details>
<summary>Faire la même chose à la main</summary>

```bash
cd api
composer install
cp .env.example .env
php artisan key:generate
```

Créez la base, puis les deux comptes, en remplaçant les deux mots de passe et en
adaptant le chemin du client MySQL :

```bash
MYSQL=/Applications/MAMP/Library/bin/mysql
"$MYSQL" --host=127.0.0.1 --port=8889 -u VOTRE_COMPTE_ADMIN -p \
  -e "CREATE DATABASE IF NOT EXISTS dripstudio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

{ echo "SET @mdp_admin='MOT_DE_PASSE_ADMIN'; SET @mdp_web='MOT_DE_PASSE_WEB';"; \
  cat database/sql/comptes.sql; } \
| "$MYSQL" --host=127.0.0.1 --port=8889 -u VOTRE_COMPTE_ADMIN -p
```

Reportez ces deux mots de passe dans `api/.env`, sur `DB_PASSWORD` et
`DB_ADMIN_PASSWORD`, puis :

```bash
php artisan migrate --database=mysql_admin
php artisan db:seed --database=mysql_admin
```

</details>

### 3. Le détourage, avec rembg

```bash
pip install "rembg[cli]"
rembg s --host 127.0.0.1 --port 7001
```

Laissez ce terminal ouvert. Sans rembg, l'application fonctionne : les photos
sont simplement affichées telles quelles, sans être détourées.

### 4. Lancer l'API

```bash
cd api
php artisan serve --host=0.0.0.0 --port=8000
```

`--host=0.0.0.0` est **indispensable** : sans cela l'API n'écoute que sur
`localhost` et le téléphone ne peut pas la joindre.

Vérifiez dans un navigateur : `http://localhost:8000/api/ping` doit répondre
`{"statut":"ok", ...}`.

### 5. L'application mobile

Relevez l'adresse IP locale de l'ordinateur :

```bash
ipconfig getifaddr en0
```

Puis, dans un autre terminal :

```bash
cd mobile
npm install
echo "EXPO_PUBLIC_API_URL=http://192.168.X.X:8000/api" > .env
npx expo start
```

En remplaçant `192.168.X.X` par l'adresse obtenue. Scannez le QR code affiché
avec Expo Go.

## Compte de démonstration

Le seeder installe un compte déjà rempli avec un dressing, ses photos et ses tenues :

| | |
| --- | --- |
| Adresse | `professeur@dripstudio.test` |
| Mot de passe | `DripStudio2026` |

Le mot de passe est modifiable avant l'installation, par la clé `DEMO_PASSWORD`
de `api/.env`. Le seeder est rejouable : `php artisan db:seed --class=DemoSeeder
--database=mysql_admin` remet ce compte à son état d'origine, sans toucher aux
autres comptes.

## Reconnaissance d'image

Le scan d'un vêtement appelle Gemini pour préremplir la catégorie, la couleur et
le motif. La clé s'obtient gratuitement sur `aistudio.google.com`, et se renseigne
dans `api/.env` :

```
GEMINI_API_KEY=votre-cle
```

**Sans clé, l'application fonctionne.** Le scan se replie sur une détection de la
couleur dominante de la photo : la couleur est proposée, la catégorie reste à
choisir à la main.

## Sécurité

- **Cloisonnement par compte** : le trait `AppartientAUtilisateur` pose un filtre
  sur les modèles `Vetement`, `Tenue` et `Profil`. La restriction est sur le
  modèle, pas dans les contrôleurs : une requête écrite plus tard en hérite
  automatiquement.
- **Deux comptes MySQL au moindre privilège** : l'API tourne en `web-user`, qui a
  seulement `SELECT, INSERT, UPDATE, DELETE` sur la base `dripstudio`. Il ne peut
  ni créer, ni modifier, ni supprimer une table. Les migrations passent par
  `dripstudio_admin`, un compte distinct. Aucun des deux n'a de droit global ni
  de `GRANT OPTION`.
- **Photos sur un disque privé** : elles ne sont jamais accessibles par URL
  directe. La route `/api/images/{id}` exige un jeton valide.
- **Jetons de 7 jours**, révoqués à la déconnexion.
- **Limites de débit** : 5 tentatives de connexion par minute, 10 inscriptions,
  10 scans.
- **Aucun secret dans le dépôt** : les mots de passe vivent dans `api/.env`, qui
  n'est pas versionné. `api/.env.example` ne contient que des clés vides.

### Limites assumées

- L'API est servie en **HTTP**, sur le réseau local. Une mise en ligne demanderait
  HTTPS.
- `APP_DEBUG=true` : les erreurs sont détaillées, ce qui est voulu en
  développement. À passer à `false` pour une mise en ligne.
- Le projet n'a aucun traitement asynchrone : les tables de file d'attente ne
  sont pas créées, et `QUEUE_CONNECTION` vaut `sync`. Un détourage lourd se fait
  donc pendant la requête.

## Problèmes fréquents

| Symptôme | Cause et solution |
| --- | --- |
| L'application affiche « serveur injoignable » | L'adresse IP du `mobile/.env` a changé. Relancez `ipconfig getifaddr en0`, corrigez le fichier, puis `npx expo start --clear` |
| `install.sh` : « connexion refusée » | MySQL n'est pas démarré, ou le mot de passe du compte d'administration est faux. Sous MAMP, il est affiché sur la page WebStart |
| Erreur de connexion à la base, port 3306 | MAMP écoute sur **8889**, pas 3306. Vérifiez `DB_PORT` dans `api/.env` |
| Les photos ne sont pas détourées | rembg n'est pas lancé. Relancez `rembg s --host 127.0.0.1 --port 7001` |
| Une modification de l'application n'apparaît pas | `npx expo start --clear`, qui vide le cache de Metro |
| Un changement de `.env` reste sans effet | `php artisan config:clear` |
| Le scan ne préremplit que la couleur | `GEMINI_API_KEY` est absente. C'est le comportement prévu |

## Références

[Maquettes Figma](https://www.figma.com/design/ZCg0Rlz4MO3vRYjglN3TaV/DripStudio)
