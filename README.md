# UneBio

Réseau social communautaire et observatoire du climat et du monde, construit avec **Laravel**, **React** et **Inertia**.

Site en ligne : [unebio.com](https://unebio.com)

## Fonctionnalités

### Réseau social

- Fil d’actualité avec publications, commentaires, réactions et sondages
- Profils (« bio ») détaillés, avec photos et photo de couverture
- Conversations privées en temps réel et notifications (y compris push)
- Groupes, événements et nouvelles de village
- Relations et célibataires par ville canadienne
- Vidéos, petites annonces et découvertes
- Signalements, suspension de comptes et panneau d’administration
- Authentification avec vérification du courriel, double facteur et clés d’accès (passkeys)
- Interface disponible en 25 langues

### Observatoire

La page d’accueil est publique et ne demande aucun compte.

- Anomalies de température mondiale par rapport à 1850-1900 (données ERA5 / Copernicus)
- Téléchargement des graphiques et du CSV
- Gaz à effet de serre, niveau de la mer, banquise, Niño 3.4, pétrole et forêts
- Observatoire mondial : agriculture, sols, déchets, énergie, océans, air, ressources et conséquences climatiques
- Population, pauvreté, mortalité et langues

Principales sources des données mises à jour automatiquement : [Copernicus / ECMWF](https://climatepulse.copernicus.eu/), [NOAA](https://gml.noaa.gov/), [NSIDC](https://nsidc.org/), [EIA via FRED](https://fred.stlouisfed.org/) et [Banque mondiale](https://data.worldbank.org/). Certaines autres données sont saisies directement dans le code avec leurs références.

## Technologies

| Couche | Outils |
|---|---|
| Serveur | PHP 8.3+, Laravel 13, Fortify, Sanctum |
| Interface | React 19, TypeScript, Inertia 3 (avec SSR), Tailwind CSS 4 |
| Temps réel | Laravel Reverb, Laravel Echo |
| Base de données | SQLite par défaut (voir [la migration vers PostgreSQL](docs/MIGRATION-POSTGRESQL.md)) |
| Graphiques climatiques | Python, Matplotlib, Pillow |
| Application mobile | Android (Kotlin), dans [`android/`](android/) |

## Installation locale

### Prérequis

- PHP 8.3 ou plus récent, avec Composer
- Node.js 22 et pnpm 10
- Python 3 (pour les graphiques climatiques)

### Étapes

```bash
git clone https://github.com/psydrmic/unebio-public.git
cd unebio-public

composer setup            # dépendances, .env, clé, migrations et compilation
php artisan storage:link  # rend les fichiers téléversés accessibles
composer dev              # démarre l’environnement de développement
```

L’application est ensuite disponible sur <http://localhost:8000>.

### Configuration (`.env`)

| Variable | Rôle |
|---|---|
| `ADMIN_EMAIL` | Courriel du compte qui a accès à `/admin` |
| `MAIL_*` | Envoi des courriels ([Mailpit](https://github.com/axllent/mailpit) en local) |
| `VAPID_*` | Notifications push (`php artisan webpush:vapid`) |
| `VITE_ADSENSE_CLIENT_ID` | Publicité (laisser vide pour la désactiver) |

La vérification du courriel est obligatoire : configurez l’envoi des courriels avant de créer un compte.

### Temps réel (Reverb)

Ajoutez ces lignes à `.env`, avec vos propres valeurs :

```dotenv
BROADCAST_CONNECTION=reverb
REVERB_APP_ID=unebio-local
REVERB_APP_KEY=cle-locale
REVERB_APP_SECRET=secret-local
REVERB_HOST=localhost
REVERB_PORT=8080
REVERB_SCHEME=http

VITE_REVERB_APP_KEY="${REVERB_APP_KEY}"
VITE_REVERB_HOST="${REVERB_HOST}"
VITE_REVERB_PORT="${REVERB_PORT}"
VITE_REVERB_SCHEME="${REVERB_SCHEME}"
```

Puis lancez `php artisan reverb:start` dans un autre terminal.

### Graphiques climatiques

```bash
python3 -m venv scripts/climat/venv
scripts/climat/venv/bin/pip install -r scripts/climat/requirements.txt
php artisan climat:generer
```

## Production

Le planificateur Laravel doit être appelé chaque minute par cron :

```cron
* * * * * cd /var/www/unebio && php artisan schedule:run >> /dev/null 2>&1
```

Il régénère les graphiques tous les jours à 6 h (heure de l’Est) et supprime les vidéos expirées.

Le script [`deploy.sh`](deploy.sh) est adapté au serveur d’UneBio (`/var/www/unebio`, Supervisor pour Reverb et le SSR). Ajustez-le à votre environnement.

> ⚠️ N’exécutez pas les seeders de démonstration en production : certains créent des comptes avec un mot de passe connu.

## Sécurité

Le middleware `LogAttackAttempts` bannit les adresses IP qui visitent des chemins pièges (`wp-login`, `.env`, `phpmyadmin`, etc.). Avant un déploiement :

- remplacez `TON_IP_ICI` par votre adresse IP dans la liste blanche ;
- vérifiez la route `/donnees-securite`, qui publie les adresses IP des tentatives ;
- adaptez ou désactivez la tâche `blacklist:export`, liée à un dépôt et à un chemin propres à UneBio.

Pour signaler une faille, communiquez en privé avec le responsable du projet plutôt que d’ouvrir un ticket public.

## Tests

```bash
composer ci:check   # style, types TypeScript, PHPStan et tests PHPUnit
```

## Application Android

Ouvrez le dossier `android/` dans Android Studio. L’application utilise par défaut l’API `https://unebio.com/api/` ; modifiez `API_BASE_URL` dans `android/app/build.gradle.kts` pour pointer vers votre serveur.

## Auteur

**Michaël Bégin**, fondateur d’[unebio.com](https://unebio.com).

## Licence

Code distribué sous [licence MIT](LICENSE). Les données de tiers restent soumises aux conditions de leurs fournisseurs.
