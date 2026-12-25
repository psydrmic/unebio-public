#!/usr/bin/env bash

# Script de déploiement pour Unebio.
# À lancer sur le VPS, depuis n'importe quel dossier :
#   bash /var/www/unebio/deploy.sh

set -e  # Arrête le script au premier échec, pour ne pas continuer sur une base cassée.

APP_DIR="/var/www/unebio"
cd "$APP_DIR"

echo "==> 1/7 Récupération du dernier code (git pull)"
git pull origin main

echo "==> 2/7 Installation des dépendances PHP"
composer install --no-dev --optimize-autoloader

echo "==> 3/7 Installation des dépendances JS et build du front-end"
pnpm install --frozen-lockfile
pnpm run build:ssr

echo "==> 4/7 Application des migrations de base de données"
php artisan migrate --force

echo "==> 5/7 Vidage des caches (config, routes, vues)"
php artisan config:clear
php artisan route:clear
php artisan view:clear

echo "==> 6/7 Vérification des permissions (storage et cache)"
sudo chown -R "$USER":www-data "$APP_DIR/storage" "$APP_DIR/bootstrap/cache"
sudo chmod -R ug+rwX "$APP_DIR/storage" "$APP_DIR/bootstrap/cache"

echo "==> 7/7 Redémarrage de Reverb (temps réel)"
sudo supervisorctl restart reverb:*
echo "==> 8/8 Redémarrage du serveur SSR"
sudo supervisorctl restart inertia-ssr
echo ""
echo "✅ Déploiement terminé."
