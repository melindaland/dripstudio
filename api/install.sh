#!/bin/bash
# Installe l API DripStudio en une commande : comptes MySQL, base, migrations, donnees
#
# Usage, depuis le dossier api/ :
#   bash install.sh
#
# Le script demande une seule chose : le compte d administration de votre
# MySQL, celui qui a le droit de creer des comptes. Sous MAMP, il s agit
# du compte indique sur la page WebStart. Tout le reste est automatique

set -euo pipefail

echo
echo "Installation de l API DripStudio"
echo "================================"
echo

# ---------------------------------------------------------------- controles

if [ ! -f artisan ]; then
    echo "Erreur : lancez ce script depuis le dossier api/ du depot."
    exit 1
fi

for outil in php composer; do
    if ! command -v "$outil" > /dev/null; then
        echo "Erreur : $outil est introuvable. Installez-le puis relancez."
        exit 1
    fi
done

# -------------------------------------------------------- client mysql

CLIENT_MYSQL="${CLIENT_MYSQL:-}"

if [ -z "$CLIENT_MYSQL" ]; then
    # MAMP range le client dans un dossier qui depend de sa version
    CLIENT_MYSQL=$(find /Applications/MAMP/Library/bin -maxdepth 2 -name mysql -type f 2>/dev/null | head -n 1)
fi

if [ -z "$CLIENT_MYSQL" ]; then
    CLIENT_MYSQL=$(command -v mysql || true)
fi

if [ -z "$CLIENT_MYSQL" ]; then
    echo "Erreur : le client mysql est introuvable."
    echo "Relancez en indiquant son chemin :"
    echo "  CLIENT_MYSQL=/chemin/vers/mysql bash install.sh"
    exit 1
fi

echo "Client MySQL : $CLIENT_MYSQL"

# ------------------------------------------------- compte d administration

HOTE_DB=$(grep '^DB_HOST=' .env.example | cut -d= -f2-)
PORT_DB=$(grep '^DB_PORT=' .env.example | cut -d= -f2-)
NOM_DB=$(grep '^DB_DATABASE=' .env.example | cut -d= -f2-)

echo
echo "Compte d administration de votre MySQL (il sert uniquement a creer"
echo "les deux comptes de l application, et n est enregistre nulle part)."
read -r -p "  Nom du compte [root] : " COMPTE_ADMIN
COMPTE_ADMIN="${COMPTE_ADMIN:-root}"
read -r -s -p "  Mot de passe : " MDP_COMPTE_ADMIN
echo

mysql_admin() {
    "$CLIENT_MYSQL" --host="$HOTE_DB" --port="$PORT_DB" \
        -u "$COMPTE_ADMIN" --password="$MDP_COMPTE_ADMIN" "$@"
}

if ! mysql_admin -e "SELECT 1;" > /dev/null 2>&1; then
    echo
    echo "Erreur : connexion refusee sur $HOTE_DB:$PORT_DB avec ce compte."
    echo "Verifiez que MySQL tourne, et le mot de passe du compte."
    exit 1
fi

echo "Connexion au serveur MySQL : ok"

# ------------------------------------------------------------ dependances

echo
echo "1/6  Dependances PHP"
composer install --no-interaction --quiet

# ------------------------------------------------------------------- .env

echo "2/6  Fichier .env"

if [ ! -f .env ]; then
    cp .env.example .env
fi

if ! grep -q '^APP_KEY=base64:' .env; then
    php artisan key:generate --quiet
fi

definir_env() {
    local cle="$1" valeur="$2"
    if grep -q "^${cle}=" .env; then
        awk -v c="$cle" -v v="$valeur" '
            index($0, c "=") == 1 { print c "=" v; next }
            { print }
        ' .env > .env.nouveau && mv .env.nouveau .env
    else
        printf '%s=%s\n' "$cle" "$valeur" >> .env
    fi
}

# Mots de passe des deux comptes de l application, 24 caracteres
# Ils ne sont jamais affiches : ils vont directement dans .env
mot_de_passe() {
    openssl rand -base64 48 | LC_ALL=C tr -dc 'A-Za-z0-9' | head -c 24
}

MDP_WEB=$(mot_de_passe)
MDP_ADMIN_APP=$(mot_de_passe)

definir_env DB_PASSWORD "$MDP_WEB"
definir_env DB_ADMIN_PASSWORD "$MDP_ADMIN_APP"

# ------------------------------------------------------- base et comptes

echo "3/6  Base de donnees et comptes au moindre privilege"

mysql_admin -e "CREATE DATABASE IF NOT EXISTS \`$NOM_DB\`
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

{
    echo "SET @mdp_admin='$MDP_ADMIN_APP'; SET @mdp_web='$MDP_WEB';"
    cat database/sql/comptes.sql
} | mysql_admin > /dev/null

# ------------------------------------------------------------ migrations

echo "4/6  Migrations"
php artisan migrate --database=mysql_admin --force --quiet

echo "5/6  Donnees de reference et compte de demonstration"
php artisan db:seed --database=mysql_admin --force --quiet

echo "6/6  Vidage des caches"
php artisan config:clear --quiet
php artisan view:clear --quiet

# ---------------------------------------------------------------- resume

IP_LOCALE=$(ipconfig getifaddr en0 2>/dev/null || echo "votre-ip-locale")

echo
echo "Installation terminee."
echo
echo "Les deux comptes MySQL de l application ont ete crees avec des mots"
echo "de passe aleatoires, ecrits dans api/.env. Ni l un ni l autre n a le"
echo "droit de modifier ou de supprimer une table."
echo
echo "Lancer l API :"
echo "  php artisan serve --host=0.0.0.0 --port=8000"
echo
echo "Puis, dans un autre terminal, l application mobile :"
echo "  cd ../mobile"
echo "  npm install"
echo "  echo \"EXPO_PUBLIC_API_URL=http://$IP_LOCALE:8000/api\" > .env"
echo "  npx expo start"
echo
