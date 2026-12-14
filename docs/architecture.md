# Architecture

## Côté mobile : un dossier par fonctionnalité

`mobile/src/features/` contient un dossier par domaine métier — `accueil`,
`dressing`, `tenues`, `ajouter`, `profil`, `auth` — et chacun porte tout ce dont
il a besoin :

```
features/dressing/
├── DressingScreen.tsx      L'écran
├── components/             Ses composants, utilisés nulle part ailleurs
├── hooks/                  Son état et ses appels à l'API
├── styles/                 Ses styles
└── utils/                  Ses calculs
```

Ce qui est réellement partagé entre plusieurs fonctionnalités remonte ailleurs :
`components/ui/` pour les briques d'interface, `components/tenue/` pour le collage
et la carte d'une tenue, `services/` pour le client HTTP, `theme/` pour les
palettes et les polices, `types/` pour les types échangés avec l'API.

`src/app/` ne contient que les **routes** d'expo-router. Chaque fichier y déclare
une URL et délègue immédiatement à un écran de `features/`. Les routes restent
ainsi lisibles d'un coup d'œil, et un écran peut être déplacé sans toucher à la
navigation.

## Le parcours d'une requête, de l'écran à la photo

Prenons l'affichage du dressing.

1. `DressingScreen` appelle le hook `useDressing`, qui garde le filtre et le
   terme de recherche.
2. Le hook confie la requête à **TanStack Query**, sous la clé
   `['vetements', filtre]`. Si la réponse est déjà en cache, elle est servie
   immédiatement et rafraîchie en arrière-plan.
3. L'appel part par `services/api.ts`, le client axios unique du projet. Un
   intercepteur y ajoute le jeton Sanctum à chaque requête ; un autre détecte un
   401 et déclenche la déconnexion.
4. Côté API, le middleware `auth:sanctum` valide le jeton, puis
   `VetementController::index` interroge le modèle. La portée globale
   `AppartientAUtilisateur` ajoute d'elle-même `where user_id = ...` : le
   contrôleur n'a pas à y penser.
5. `VetementResource` traduit chaque vêtement en JSON. Le champ `photo_url` n'est
   pas un chemin de fichier mais l'URL de la route `/api/images/{id}`.
6. Quand l'application affiche la photo, elle appelle cette route **avec le
   jeton**. `ImageVetementController` vérifie que l'image appartient bien à
   l'utilisatrice, puis lit le fichier sur le disque privé et le renvoie.

Le point important est la dernière étape : les photos ne sont **jamais** servies
par une URL publique. Elles sortent de `storage/app/private/`, où aucun serveur
web n'a accès, et transitent par une route authentifiée. Le chemin du fichier ne
quitte jamais la base.

## La génération du look du jour

### 1. La météo

`MeteoService` interroge Open-Meteo à la position du téléphone, ou à défaut à la
dernière position mémorisée dans le profil. Le relevé est mis en cache, pour ne
pas rappeler le service à chaque ouverture de l'écran. Il en ressort la
température, le ressenti, le vent en km/h, la probabilité de pluie et un code
météo traduit en description.

Deux seuils en découlent :

- **pluie** : il pleut maintenant, ou la probabilité dépasse 50 % — on part pour
  la journée, pas pour l'instant présent ;
- **vent** : au-delà de 30 km/h, une pièce coupe-vent passe en premier.

### 2. Les emplacements à couvrir

`TenueService::proposer` lit dans `categories` les emplacements marqués
`obligatoire`, et les remplit un par un. Une pièce couvrant deux emplacements,
une robe occupe le haut et le bas, fait sauter la case secondaire. L'extérieur
n'est pas obligatoire : il n'est ajouté que si la météo le justifie et qu'une
pièce convient.

Si un emplacement obligatoire ne trouve aucune pièce adaptée, la proposition
échoue entièrement plutôt que de rendre une tenue incomplète. L'application
affiche alors qu'il n'y a pas assez de vêtements pour la température du jour.

### 3. Le choix d'une pièce, et la priorité aux oubliées

Pour chaque emplacement, la sélection part des vêtements dont la plage de
température couvre celle du jour. S'il pleut, l'algorithme cherche d'abord une
pièce imperméable ; s'il vente, une pièce coupe-vent.

Vient ensuite le cœur de la démarche éco-responsable. Les candidats sont triés par
`oubliesDabord` : les pièces **jamais portées** d'abord, puis les plus anciennement
portées, puis celles au plus faible compteur. Les huit premières sont retenues, et
le choix final est **tiré au sort parmi celles qui ont le plus petit nombre de
ports**.

Ce tirage est volontaire. Un tri seul rendrait toujours la même tenue tant qu'on
ne l'a pas portée, et l'application deviendrait prévisible. 

### 4. L'empilement visuel

Les pièces retenues sont triées par `couche` — peau, intermédiaire, extérieur —
et cet ordre devient l'`ordre_affichage` de la table de liaison. Côté mobile,
`MiseAPlatTenue` place chaque pièce dans un gabarit fixe, choisi selon le nombre
de pièces. Les positions et les angles sont **constants par emplacement**, jamais
tirés au hasard : une même tenue doit garder exactement la même allure d'un
affichage à l'autre.

### 5. Le look du jour tient la journée

Une proposition n'est pas enregistrée en base. L'accueil mémorise sur le téléphone
les identifiants des pièces et le contexte météo, avec la date du jour, et relit
cette mémoire tant que la date n'a pas changé. Le look ne bouge donc pas d'une
ouverture à l'autre, mais change tout seul le lendemain. Ce n'est qu'au moment où
on l'enregistre, ou qu'on note l'avoir porté, qu'une ligne apparaît dans `tenues`.
