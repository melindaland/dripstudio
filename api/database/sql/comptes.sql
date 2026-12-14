-- Comptes MySQL de DripStudio

--   dripstudio_admin : lance les migrations et les seeders. Il a besoin
--                      de CREATE, ALTER, INDEX, REFERENCES et DROP
--
--   web-user         : fait tourner l API au quotidien. SELECT, INSERT,
--                      UPDATE, DELETE et rien d autre. DELETE lui sert a
--                      la deconnexion, au cache, au
--                      limiteur de debit et au remplacement des photos
--
-- Aucun des deux n a de droit global (*.*) ni GRANT OPTION : ni l un ni
-- l autre ne peut s attribuer de nouveaux droits, ni toucher aux autres
-- bases de MAMP

-- COMMENT LANCER CE SCRIPT
--
--
-- Creer un compte MySQL exige le droit CREATE USER. Ce script se lance
-- donc une fois avec le compte d administration de votre installation
-- MySQL, celui qui a ce droit. Aucun nom de compte n est ecrit ici : il
-- arrive dans une variable du terminal, au meme titre que les mots de
-- passe. Les comptes crees ci-dessous, eux, n auront jamais ce droit
--
-- Les mots de passe sont deja dans api/.env, qui n est pas versionne :
-- la commande les y relit, ils ne transitent donc ni par l historique du
-- terminal ni par un copier-coller
--
-- Depuis api/, en adaptant les deux premieres lignes :
--   - le sous-dossier mysql*, que ls /Applications/MAMP/Library/bin/ affiche
--   - le compte d administration de votre MySQL
--
--   MYSQL=/Applications/MAMP/Library/bin/mysql80/bin/mysql
--   COMPTE_ADMIN=votre_compte_admin_mysql
--   ADMIN=$(grep '^DB_ADMIN_PASSWORD=' .env | cut -d= -f2-)
--   WEB=$(grep '^DB_PASSWORD=' .env | cut -d= -f2-)
--   { echo "SET @mdp_admin='$ADMIN'; SET @mdp_web='$WEB';"; \
--     cat database/sql/comptes.sql; } \
--   | "$MYSQL" --host=127.0.0.1 --port=8889 -u "$COMPTE_ADMIN" -p
--
-- Pour relire un mot de passe plus tard : grep DB_ .env
--
-- Le script est rejouable : il remet les droits a plat avant de les
-- reposer, et reapplique le mot de passe des variables a chaque passage
--
-- En cas d erreur, le client MySQL s arrete a la premiere ligne fautive
-- (ne lancez pas ce script avec --force, qui enjamberait les erreurs)
--
-- Compatible MySQL 5.7 comme 8 : CREATE USER IF NOT EXISTS, ALTER USER,
-- PREPARE et la forme globale de REVOKE existent dans les deux


-- Controle des variables, avant de toucher a quoi que ce soit
SELECT IF(
    @mdp_admin IS NULL OR @mdp_admin = '' OR @mdp_web IS NULL OR @mdp_web = '',
    'ERREUR : definissez @mdp_admin et @mdp_web avant de lancer ce script',
    'Variables presentes, creation des comptes'
) AS controle;


-- Creation et mot de passe
--
-- CREATE USER n accepte pas de variable dans IDENTIFIED BY : il faut
-- construire la requete puis la preparer. ALTER USER suit, pour que le
-- mot de passe des variables s applique meme si le compte existait deja

SET @requete = CONCAT("CREATE USER IF NOT EXISTS 'dripstudio_admin'@'localhost' IDENTIFIED BY '", @mdp_admin, "'");
PREPARE creation FROM @requete; EXECUTE creation; DEALLOCATE PREPARE creation;
SET @requete = CONCAT("ALTER USER 'dripstudio_admin'@'localhost' IDENTIFIED BY '", @mdp_admin, "'");
PREPARE creation FROM @requete; EXECUTE creation; DEALLOCATE PREPARE creation;

SET @requete = CONCAT("CREATE USER IF NOT EXISTS 'dripstudio_admin'@'127.0.0.1' IDENTIFIED BY '", @mdp_admin, "'");
PREPARE creation FROM @requete; EXECUTE creation; DEALLOCATE PREPARE creation;
SET @requete = CONCAT("ALTER USER 'dripstudio_admin'@'127.0.0.1' IDENTIFIED BY '", @mdp_admin, "'");
PREPARE creation FROM @requete; EXECUTE creation; DEALLOCATE PREPARE creation;

SET @requete = CONCAT("CREATE USER IF NOT EXISTS 'web-user'@'localhost' IDENTIFIED BY '", @mdp_web, "'");
PREPARE creation FROM @requete; EXECUTE creation; DEALLOCATE PREPARE creation;
SET @requete = CONCAT("ALTER USER 'web-user'@'localhost' IDENTIFIED BY '", @mdp_web, "'");
PREPARE creation FROM @requete; EXECUTE creation; DEALLOCATE PREPARE creation;

SET @requete = CONCAT("CREATE USER IF NOT EXISTS 'web-user'@'127.0.0.1' IDENTIFIED BY '", @mdp_web, "'");
PREPARE creation FROM @requete; EXECUTE creation; DEALLOCATE PREPARE creation;
SET @requete = CONCAT("ALTER USER 'web-user'@'127.0.0.1' IDENTIFIED BY '", @mdp_web, "'");
PREPARE creation FROM @requete; EXECUTE creation; DEALLOCATE PREPARE creation;


-- Remise a plat des droits
--
-- On repart de zero a chaque passage : sans cela, un droit accorde lors
-- d un essai precedent resterait en place sans que personne ne le voie

REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'dripstudio_admin'@'localhost';
REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'dripstudio_admin'@'127.0.0.1';
REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'web-user'@'localhost';
REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'web-user'@'127.0.0.1';


-- Droits des migrations et des seeders, sur dripstudio uniquement

GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES, DROP
    ON `dripstudio`.* TO 'dripstudio_admin'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES, DROP
    ON `dripstudio`.* TO 'dripstudio_admin'@'127.0.0.1';


-- Droits de l API au quotidien, sur dripstudio uniquement
-- Ni CREATE, ni ALTER, ni DROP : l API ne modifie jamais le schema

GRANT SELECT, INSERT, UPDATE, DELETE
    ON `dripstudio`.* TO 'web-user'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE
    ON `dripstudio`.* TO 'web-user'@'127.0.0.1';


FLUSH PRIVILEGES;


-- Preuves : ce que chaque compte a vraiment le droit de faire
-- Attendu : une ligne USAGE (aucun droit global) puis la ligne des
-- droits sur `dripstudio`, et aucun WITH GRANT OPTION

SHOW GRANTS FOR 'dripstudio_admin'@'localhost';
SHOW GRANTS FOR 'dripstudio_admin'@'127.0.0.1';
SHOW GRANTS FOR 'web-user'@'localhost';
SHOW GRANTS FOR 'web-user'@'127.0.0.1';
