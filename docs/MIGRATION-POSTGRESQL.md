# Migrer de SQLite vers PostgreSQL — tutoriel complet

Ce guide explique pas à pas comment passer ton site de **SQLite** (le fichier
`database/database.sqlite`) à **PostgreSQL** sur ton VPS Ubuntu, sans perdre de
données : comptes, mots de passe, posts, messages, groupes, photos, etc.

Toute la procédure a été testée de bout en bout (Ubuntu, PostgreSQL 16, pgloader 3.6).

Temps estimé : **1 h** pour la répétition, puis **15 à 30 minutes** de coupure du site
pour la vraie migration.

---

## Sommaire

0. [Ce qui a déjà été adapté dans le code](#0-ce-qui-a-déjà-été-adapté-dans-le-code)
1. [Vue d'ensemble](#1-vue-densemble)
2. [Avant de commencer : répétition, puis production](#2-avant-de-commencer--répétition-puis-production)
3. [Installer les outils](#3-installer-les-outils)
4. [Créer l'utilisateur PostgreSQL](#4-créer-lutilisateur-postgresql)
5. [Copier la base SQLite](#5-copier-la-base-sqlite)
6. [Créer la base PostgreSQL vide](#6-créer-la-base-postgresql-vide)
7. [Créer les tables avec Laravel](#7-créer-les-tables-avec-laravel)
8. [Vérifier et corriger les données](#8-vérifier-et-corriger-les-données)
9. [Copier les données avec pgloader](#9-copier-les-données-avec-pgloader)
10. [Vérifier la copie](#10-vérifier-la-copie)
11. [Brancher le site sur PostgreSQL](#11-brancher-le-site-sur-postgresql)
12. [Tester le site](#12-tester-le-site)
13. [Mise en production : l'ordre exact](#13-mise-en-production--lordre-exact)
14. [Retour en arrière](#14-retour-en-arrière)
15. [Sauvegardes PostgreSQL au quotidien](#15-sauvegardes-postgresql-au-quotidien)
16. [Repartir d'une base PostgreSQL neuve](#16-repartir-dune-base-postgresql-neuve)
17. [Problèmes fréquents et solutions](#17-problèmes-fréquents-et-solutions)
18. [Aide-mémoire SQLite → PostgreSQL](#18-aide-mémoire-sqlite--postgresql)

---

## 0. Ce qui a déjà été adapté dans le code

Le projet passe presque entièrement par Eloquent / le Query Builder de Laravel, qui
génère le bon SQL pour chaque base. Trois endroits utilisaient du SQL propre à une
base ; ils ont été corrigés et fonctionnent maintenant sur SQLite **et** PostgreSQL
(et MySQL) :

| Fichier                                            | Problème sous PostgreSQL                                                                             | Correctif                                                       |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `app/Http/Controllers/PostController.php`          | Le tri « Tendance » utilisait `julianday()`, qui n'existe que dans SQLite → erreur 500.              | Calcul de l'âge du post adapté à chaque base.                   |
| `SearchController.php`, `Admin/UserController.php` | `LIKE` distingue les majuscules sous PostgreSQL : « marie » ne trouvait plus « Marie ».              | `whereLike()`, qui utilise `ILIKE` sous PostgreSQL.             |
| `RelationsController.php`                          | PostgreSQL ignore le seed de `inRandomOrder()` : doublons et membres manquants d'une page à l'autre. | Nouveau mélange stable `orderBySeed()` (dans `Controller.php`). |

Ces trois cas sont vérifiés par `tests/Feature/DatabasePortabilityTest.php`.

Une commande a aussi été ajoutée pour la migration :
**`php artisan db:verifier-postgresql`** (voir étapes 8 et 10). Elle repère les données
que SQLite accepte mais que PostgreSQL refuse, et compare les deux bases après la copie.

---

## 1. Vue d'ensemble

```
                 DB_CONNECTION=pgsql php artisan migrate
      ┌──────────────┐ ───────────────────────────────────────▶ ┌──────────────────┐
      │   Laravel    │   crée les tables avec les bons types     │ PostgreSQL (vide)│
      └──────────────┘                                           └────────▲─────────┘
                                                                          │
┌─────────────────────┐   copie   ┌──────────────────┐   pgloader          │
│ database.sqlite     │ ────────▶ │ copie .sqlite    │ ────────────────────┘
│ (ton site, intouché)│           │ (vérifiée,       │   copie les lignes
└─────────────────────┘           │  corrigée)       │
                                  └──────────────────┘
```

1. On travaille sur une **copie** du fichier SQLite : l'original n'est jamais modifié,
   ce qui rend le retour en arrière instantané.
2. **Laravel crée les tables** dans PostgreSQL avec tes migrations (bons types,
   index, clés étrangères).
3. `db:verifier-postgresql` **repère et corrige** les données que PostgreSQL refuserait.
4. **pgloader copie les lignes** de la copie SQLite vers PostgreSQL.
5. On vérifie, puis on change 6 lignes du `.env`.

> ⚠️ **Pourquoi la vérification (étape 8) est indispensable** : SQLite accepte des
> textes plus longs que la colonne, des JSON vides, des caractères nuls… PostgreSQL les
> refuse, et pgloader rejette alors **tout un lot de lignes**, pas seulement la ligne
> fautive (lors des tests, une seule ville trop longue a vidé toute la table `users`).
> Pire : un caractère nul fait **tronquer le texte sans aucun message**.

---

## 2. Avant de commencer : répétition, puis production

Tu vas faire la procédure **deux fois** :

1. **Répétition** (étapes 3 à 10) : sur une copie, vers une base de test `bio_essai`.
   Le site continue de tourner normalement pendant ce temps, rien n'est modifié.
2. **Production** (étape 13) : la même chose pour de vrai, site en maintenance, vers la
   base `bio`, puis bascule du `.env`.

### 2.1 Mettre le code à jour sur le VPS

Les correctifs et la commande `db:verifier-postgresql` doivent être présents sur le
serveur. Une fois la branche fusionnée dans ta branche principale :

```bash
cd /chemin/vers/ton/projet
git pull
composer install --no-dev --optimize-autoloader
```

Ce code fonctionne aussi avec SQLite : tu peux le déployer dès maintenant, sans risque.

### 2.2 Trouver le dossier du projet

Si tu ne te souviens plus où il est :

```bash
ls /var/www
# ou
sudo find / -name artisan -not -path "*/vendor/*" 2>/dev/null
```

### 2.3 Définir les variables de travail

Pour éviter les fautes de frappe, toutes les commandes de ce guide utilisent quelques
variables. **Colle ce bloc au début de chaque session SSH** (elles disparaissent quand
tu te déconnectes), en adaptant les deux premières lignes :

```bash
export PROJET=/var/www/bio                 # ← le dossier de ton projet (celui qui contient "artisan")
export PGMDP='COLLE-ICI-LE-MOT-DE-PASSE'   # ← le mot de passe créé à l'étape 4
export MIGR=/var/tmp/migration-bio         # dossier de travail pour la migration
export PGBASE=bio_essai                    # répétition : bio_essai — production : bio
export PGURL="postgresql://bio:${PGMDP}@127.0.0.1:5432/${PGBASE}"
mkdir -p "$MIGR"
```

Vérifie : `echo "$PGURL"` doit afficher une adresse complète, avec le mot de passe.

> ⚠️ Le mot de passe ne doit contenir **que des lettres et des chiffres** (celui généré
> à l'étape 4). Un `@`, `/`, `:`, `?` ou `#` casse l'adresse `postgresql://…` : psql
> se connecte alors au mauvais endroit (voir section 17).

### 2.4 Où sont tes données aujourd'hui ?

Ton `.env` contient `DB_CONNECTION=sqlite` sans `DB_DATABASE` : Laravel utilise donc
le fichier **`$PROJET/database/database.sqlite`**. Vérifie qu'il existe :

```bash
ls -lh "$PROJET/database/database.sqlite"
```

---

## 3. Installer les outils

```bash
sudo apt update
sudo apt install -y postgresql postgresql-contrib pgloader sqlite3
sudo systemctl enable --now postgresql
psql --version        # PostgreSQL 14 ou plus récent
pgloader --version
```

- `postgresql` : le serveur de base de données.
- `pgloader` : l'outil qui copie les données.
- `sqlite3` : pour faire une copie propre du fichier SQLite et le corriger au besoin.

### Extension PHP pour PostgreSQL

```bash
php -v                                   # note la version, ex. 8.4
sudo apt install -y php8.4-pgsql         # ← adapte 8.4 à ta version
php -m | grep -i pgsql                   # doit afficher pdo_pgsql et pgsql
```

Puis redémarre PHP pour que le site la voie aussi :

```bash
sudo systemctl restart php8.4-fpm        # ← adapte la version ; ou "apache2" si tu utilises Apache
```

---

## 4. Créer l'utilisateur PostgreSQL

Génère un mot de passe solide, composé uniquement de lettres et de chiffres (les
caractères spéciaux posent problème dans les adresses `postgresql://…`) :

```bash
openssl rand -hex 24
```

**Note-le** (gestionnaire de mots de passe), c'est lui qui va dans `PGMDP` (étape 2.3)
et dans le `.env` (étape 11). Puis crée l'utilisateur `bio` :

```bash
sudo -u postgres psql -c "CREATE USER bio WITH PASSWORD 'LE-MOT-DE-PASSE-GÉNÉRÉ';"
```

Maintenant que tu as le mot de passe, **colle le bloc de variables de l'étape 2.3**.

---

## 5. Copier la base SQLite

On ne travaille jamais sur le fichier du site : on en fait une copie avec la commande
`.backup` de SQLite, qui fonctionne même pendant que le site écrit dedans (un simple
`cp` pourrait copier un fichier à moitié écrit).

```bash
sudo sqlite3 "$PROJET/database/database.sqlite" ".backup '$MIGR/bio.sqlite'"
sudo chown "$USER": "$MIGR/bio.sqlite"
ls -lh "$MIGR/bio.sqlite"
```

---

## 6. Créer la base PostgreSQL vide

```bash
sudo -u postgres createdb -O bio -E UTF8 -T template0 "$PGBASE"
psql "$PGURL" -c "SELECT current_database(), current_user;"
```

La deuxième commande doit afficher `bio_essai | bio` (ou `bio | bio` en production).
Si elle affiche une erreur d'authentification, voir la section 17.

> `-E UTF8` garantit que les accents et les émojis passent sans problème.

---

## 7. Créer les tables avec Laravel

```bash
cd "$PROJET"
php artisan config:clear
DB_CONNECTION=pgsql DB_HOST=127.0.0.1 DB_PORT=5432 DB_DATABASE="$PGBASE" DB_USERNAME=bio DB_PASSWORD="$PGMDP" \
  php artisan migrate --force
```

- `config:clear` est **obligatoire** : si la configuration est en cache
  (`php artisan config:cache`), Laravel ignore les variables passées sur la ligne de
  commande.
- `DB_CONNECTION=pgsql` fait de PostgreSQL la base par défaut **pour cette commande
  seulement** : ton `.env` et ta base SQLite ne sont pas touchés. (Ne remplace pas ça
  par `--database=pgsql` : deux migrations, celles des notifications push et des jetons
  d'API, suivent la base par défaut et partiraient ailleurs.)

Tu dois voir défiler une cinquantaine de migrations en `DONE`. Vérifie :

```bash
psql "$PGURL" -c "\dt"
```

---

## 8. Vérifier et corriger les données

```bash
cd "$PROJET"
DB_DATABASE="$MIGR/bio.sqlite" php artisan db:verifier-postgresql "$PGURL" --corriger
```

👉 **Première ligne à vérifier** : `Source SQLite : /var/tmp/migration-bio/bio.sqlite`.
Elle doit indiquer **la copie**, pas le fichier du site. Sinon, arrête-toi et relance
`php artisan config:clear`.

La commande fait 4 contrôles :

| Contrôle             | Ce qu'il repère                                                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 1. Migrations        | Les deux bases ont bien exactement les mêmes migrations.                                                                       |
| 2. Données refusées  | Texte plus long que la colonne (ex. > 255 caractères), JSON vide ou invalide, booléen qui n'est ni 0 ni 1, caractère nul `\0`. |
| 3. Lignes orphelines | Ligne qui pointe vers une ligne supprimée (ex. commentaire d'un post qui n'existe plus).                                       |
| 4. Comparaison       | Nombre de lignes de chaque table des deux côtés (à ce stade PostgreSQL est vide, c'est normal).                                |

Avec `--corriger`, elle répare **dans la copie** les deux cas sans risque :

- les **caractères nuls** sont retirés du texte (invisibles, ils n'ont rien à faire là) ;
- les **JSON vides** (`''`) sont remplacés par `NULL` (vide).

Exemple de sortie :

```
Source SQLite : /var/tmp/migration-bio/bio.sqlite

1. Migrations
   OK, 51 migrations identiques des deux côtés.
2. Données refusées par PostgreSQL
   ✓ posts.content : caractères nuls retirés (1 ligne(s))
   ✗ users.city : texte de plus de 255 caractères — 1 ligne(s), id : 2
3. Lignes orphelines (clé étrangère vers une ligne supprimée)
   ✗ comments (vers posts) : 1 ligne(s) orpheline(s), id : 4
...
2 problème(s) à corriger dans SQLite avant de lancer pgloader.
```

### 8.1 Corriger à la main ce qui reste

Les deux autres cas demandent une décision de ta part. Tu les corriges dans la
**copie** avec `sqlite3`, en reprenant les `id` affichés par la commande :

**Texte trop long** : le raccourcir à la taille de la colonne (ici 255) :

```bash
sqlite3 "$MIGR/bio.sqlite" "SELECT id, city FROM users WHERE id IN (2);"   # regarder avant
sqlite3 "$MIGR/bio.sqlite" "UPDATE users SET city = substr(city, 1, 255) WHERE id IN (2);"
```

**Lignes orphelines** : elles n'étaient déjà plus visibles sur le site (leur parent
n'existe plus), on les supprime :

```bash
sqlite3 "$MIGR/bio.sqlite" "DELETE FROM comments WHERE id IN (4);"
```

(Si la commande affiche `rowid : …` au lieu de `id : …`, écris `WHERE rowid IN (…)`.)

**JSON invalide** (rare, pas `''` mais du texte cassé) : regarde la valeur, puis
corrige-la ou mets-la à `NULL` :

```bash
sqlite3 "$MIGR/bio.sqlite" "SELECT id, photos FROM classified_ads WHERE id IN (1);"
sqlite3 "$MIGR/bio.sqlite" "UPDATE classified_ads SET photos = NULL WHERE id IN (1);"
```

Relance la vérification **jusqu'à obtenir** :

```
Aucun problème : tu peux lancer la copie avec pgloader.
```

> Si tu corriges quelque chose pendant la répétition, **note-le** : il faudra refaire
> la même correction pendant la migration en production (étape 13), sur une nouvelle
> copie. La commande te le redira de toute façon.

---

## 9. Copier les données avec pgloader

### 9.1 Écrire le fichier de configuration

Cette commande crée le fichier en y mettant automatiquement tes variables :

```bash
cat > "$MIGR/migration.load" <<EOF
LOAD DATABASE
     FROM sqlite://$MIGR/bio.sqlite
     INTO $PGURL

WITH data only,
     truncate,
     disable triggers,
     reset sequences

EXCLUDING TABLE NAMES LIKE 'migrations', 'cache', 'cache_locks', 'sessions', 'jobs', 'job_batches', 'sqlite_sequence';
EOF
chmod 600 "$MIGR/migration.load"      # il contient le mot de passe
cat "$MIGR/migration.load"            # vérifie que les chemins et l'adresse sont remplis
```

Ce que fait chaque option :

| Option                                     | Rôle                                                                                                                                                                  |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data only`                                | Ne crée pas les tables (Laravel l'a fait à l'étape 7), copie juste les lignes.                                                                                        |
| `truncate`                                 | Vide les tables PostgreSQL avant d'importer.                                                                                                                          |
| `disable triggers`                         | Suspend les clés étrangères pendant l'import, sinon l'ordre des tables poserait problème (un post copié avant son auteur…).                                           |
| `reset sequences`                          | Recale les compteurs d'`id` (l'équivalent de l'auto-incrément) après l'import.                                                                                        |
| `EXCLUDING … 'migrations'`                 | Déjà remplie par `php artisan migrate`.                                                                                                                               |
| `EXCLUDING … 'cache', 'sessions', 'jobs'…` | Données temporaires, inutiles à copier. Conséquence : les membres connectés devront **se reconnecter une fois** (sauf ceux qui avaient coché « Se souvenir de moi »). |
| `EXCLUDING … 'sqlite_sequence'`            | Table interne de SQLite, sans équivalent dans PostgreSQL.                                                                                                             |

### 9.2 Lancer la copie

```bash
cd "$MIGR" && pgloader migration.load
```

À la fin, pgloader affiche un tableau récapitulatif :

```
             table name     errors       rows      bytes      total time
-----------------------  ---------  ---------  ---------  --------------
                  users          0         40    13.1 kB          0.188s
                  posts          0         59    13.0 kB          0.472s
                    ...
-----------------------  ---------  ---------  ---------  --------------
        Reset Sequences          0         26                     0.044s
    Create Foreign Keys          0         36                     0.032s
-----------------------  ---------  ---------  ---------  --------------
      Total import time          ✓        181    33.1 kB          1.396s
```

👉 **La colonne `errors` doit être à 0 partout, et la dernière ligne doit afficher `✓`.**

Pendant la copie, pgloader affiche beaucoup de `WARNING` de ce genre :
`… is casted to type "text" which is not the same as "character varying" …` ou
`constraint "…" does not exist, skipping`. **Ils sont normaux**, ignore-les.
Seules les lignes `ERROR` comptent.

> ⚠️ **Si une erreur apparaît** : ne relance pas simplement pgloader. Une copie ratée
> laisse la base PostgreSQL sans certaines clés étrangères, et pgloader ne les recrée
> pas à la relance. Il faut : corriger la cause (étape 8), puis **repartir d'une base
> neuve** (étape 16) et refaire les étapes 7 → 9.

---

## 10. Vérifier la copie

### 10.1 Comparer les deux bases

Relance la même commande (sans `--corriger`) :

```bash
cd "$PROJET"
DB_DATABASE="$MIGR/bio.sqlite" php artisan db:verifier-postgresql "$PGURL"
```

Le tableau doit afficher `OK` sur chaque ligne, y compris la dernière,
`(clés étrangères)`, et la commande doit se terminer par :

```
Copie complète : les deux bases contiennent les mêmes données.
```

### 10.2 Recaler les compteurs d'id (sécurité)

pgloader l'a normalement fait (`Reset Sequences`), mais ce script ne coûte rien et
évite l'erreur `duplicate key value violates unique constraint "users_pkey"` à la
première inscription. Il est sans risque et peut être relancé :

```bash
psql "$PGURL" <<'SQL'
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT c.table_name, c.column_name,
           pg_get_serial_sequence(quote_ident(c.table_name), c.column_name) AS seq
    FROM information_schema.columns c
    WHERE c.table_schema = 'public'
      AND pg_get_serial_sequence(quote_ident(c.table_name), c.column_name) IS NOT NULL
  LOOP
    EXECUTE format(
      'SELECT setval(%L, COALESCE((SELECT MAX(%I) FROM %I), 0) + 1, false)',
      r.seq, r.column_name, r.table_name
    );
  END LOOP;
END $$;
SQL
```

### 10.3 Jeter un œil aux données

```bash
psql "$PGURL" -c "SELECT id, name, city, is_single, created_at FROM users ORDER BY id LIMIT 5;"
psql "$PGURL" -c "SELECT id, photos FROM users WHERE photos IS NOT NULL LIMIT 3;"
psql "$PGURL" -c "SELECT id, left(content, 60) FROM posts ORDER BY id DESC LIMIT 5;"
```

Vérifie que les accents et les émojis sont intacts, que les booléens affichent `t`/`f`,
et que les dates sont les mêmes que sur le site.

**🎉 Si tout est bon, la répétition est terminée.** Tu peux supprimer la base d'essai :

```bash
sudo -u postgres dropdb bio_essai
rm -rf "$MIGR"
```

Et passer à la production (étape 13) quand tu veux.

---

## 11. Brancher le site sur PostgreSQL

> Cette étape ne se fait qu'**en production** (étape 13), pas pendant la répétition.

Sauvegarde le `.env` actuel, puis ouvre-le :

```bash
cd "$PROJET"
cp .env .env.sqlite.backup
nano .env
```

Remplace le bloc base de données :

```dotenv
DB_CONNECTION=sqlite
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=laravel
# DB_USERNAME=root
# DB_PASSWORD=
```

par (avec **ton** mot de passe) :

```dotenv
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=bio
DB_USERNAME=bio
DB_PASSWORD=LE-MOT-DE-PASSE-GÉNÉRÉ
```

(Dans `nano` : `Ctrl+O` puis `Entrée` pour enregistrer, `Ctrl+X` pour quitter.)

Puis :

```bash
php artisan config:clear
php artisan migrate:status        # doit lister les migrations en "Ran", sans erreur
php artisan db:show              # doit afficher "PostgreSQL" et la base "bio"
```

Si tu utilises les caches Laravel en production, reconstruis-les :

```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

Et redémarre ce qui garde une connexion ouverte :

```bash
sudo systemctl restart php8.4-fpm    # ← adapte la version
php artisan queue:restart            # si tu as des workers de file d'attente
```

> Le site utilise la base aussi pour les **sessions**, le **cache** et la **file
> d'attente** (`SESSION_DRIVER=database`, etc.) : ils passent automatiquement sur
> PostgreSQL, rien à changer.

---

## 12. Tester le site

Liste de contrôle, dans le navigateur :

- [ ] **Connexion** avec ton compte (les mots de passe ont été copiés tels quels).
- [ ] **Inscription** d'un compte de test (vérifie que les compteurs d'id sont bons).
- [ ] **Fil d'actualité**, onglet **Récents** et onglet **Tendance**.
- [ ] **Publier** un post, **commenter**, **réagir** (j'aime / je n'aime pas).
- [ ] **Recherche** : tape un prénom **en minuscules** (« marie ») → doit trouver « Marie ».
- [ ] **Relations** : choisis une ville, fais défiler plusieurs pages → pas de doublon.
- [ ] **Conversations** : envoyer un message.
- [ ] **Groupes**, **Petites annonces**, **Découvertes**, **Nouvelles du village**, **Événements**, **Sondages**, **Vidéos**.
- [ ] **Profil** : modifier ses infos et ses photos.
- [ ] **Admin** : tableau de bord et recherche d'utilisateurs.
- [ ] **Notifications**.

Et surveille les erreurs pendant que tu navigues :

```bash
tail -f "$PROJET/storage/logs/laravel.log"
```

(`Ctrl+C` pour arrêter.)

---

## 13. Mise en production : l'ordre exact

Une fois la répétition réussie. Prévois un moment calme (peu de visiteurs).

```bash
# ── 0. Variables, cette fois pour la vraie base "bio"
export PROJET=/var/www/bio                 # ← adapte
export PGMDP='LE-MOT-DE-PASSE-GÉNÉRÉ'
export MIGR=/var/tmp/migration-bio
export PGBASE=bio
export PGURL="postgresql://bio:${PGMDP}@127.0.0.1:5432/${PGBASE}"
mkdir -p "$MIGR"
cd "$PROJET"

# ── 1. Mettre le site en maintenance (plus aucune écriture dans SQLite)
php artisan down --secret="un-code-secret-a-toi"
#    → toi seul peux encore voir le site via https://ton-site/un-code-secret-a-toi

# ── 2. Laisser finir les tâches en cours de la file d'attente (si tu en as)
php artisan queue:restart

# ── 3. Sauvegarde de sécurité du fichier SQLite, gardée dans ton dossier personnel
sudo sqlite3 "$PROJET/database/database.sqlite" ".backup '$HOME/sauvegarde-bio-$(date +%F).sqlite'"
```

Puis enchaîne les étapes, dans l'ordre :

| Étape            | Quoi                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| **5**            | Copier la base SQLite (nouvelle copie : elle contient les données du jour)                       |
| **6**            | Créer la base PostgreSQL `bio`                                                                   |
| **7**            | Créer les tables                                                                                 |
| **8**            | Vérifier et corriger (`--corriger`, plus les corrections manuelles notées pendant la répétition) |
| **9**            | Copier avec pgloader → `errors` à 0 et `✓`                                                       |
| **10.1 et 10.2** | Vérifier la copie → « Copie complète », puis recaler les compteurs d'id                          |
| **11**           | Basculer le `.env`, vider/reconstruire les caches, redémarrer PHP                                |
| **12**           | Tester via `https://ton-site/un-code-secret-a-toi`                                               |

Enfin, rouvre le site :

```bash
php artisan up
```

**Garde le fichier SQLite et la sauvegarde** au moins quelques semaines, le temps d'être
sûr que tout va bien. Ensuite, supprime le dossier de travail : `rm -rf "$MIGR"`
(il contient une copie de toutes les données).

---

## 14. Retour en arrière

Le fichier SQLite du site n'a **jamais été modifié** (on a toujours travaillé sur une
copie). Pour revenir à SQLite :

```bash
cd "$PROJET"
cp .env.sqlite.backup .env
php artisan config:clear
php artisan config:cache           # si tu utilises le cache de config
sudo systemctl restart php8.4-fpm
php artisan up
```

Le nouveau code fonctionne aussi avec SQLite, pas besoin de revenir à l'ancienne version.

⚠️ Si le site a déjà tourné sur PostgreSQL pendant un moment, les nouvelles données
(inscriptions, messages…) ne sont **que** dans PostgreSQL. Revenir à SQLite les ferait
disparaître : dans ce cas, il vaut mieux corriger le problème côté PostgreSQL.

---

## 15. Sauvegardes PostgreSQL au quotidien

Avec SQLite, sauvegarder = copier un fichier. Avec PostgreSQL, on utilise `pg_dump` :

```bash
# Sauvegarde (format compressé)
pg_dump "postgresql://bio:LE-MOT-DE-PASSE@127.0.0.1:5432/bio" -Fc -f ~/bio-$(date +%F).dump

# Restauration dans une base neuve
sudo -u postgres createdb -O bio -E UTF8 -T template0 bio_restauree
pg_restore --no-owner -d "postgresql://bio:LE-MOT-DE-PASSE@127.0.0.1:5432/bio_restauree" ~/bio-2026-10-01.dump
```

### Sauvegarde automatique chaque nuit

1. Pour ne pas écrire le mot de passe dans la tâche planifiée, crée `~/.pgpass` :
    ```bash
    echo "127.0.0.1:5432:bio:bio:LE-MOT-DE-PASSE-GÉNÉRÉ" > ~/.pgpass
    chmod 600 ~/.pgpass
    mkdir -p ~/sauvegardes
    ```
2. Ouvre les tâches planifiées avec `crontab -e`, et ajoute cette ligne (sauvegarde à
   3 h du matin, conservée 14 jours) :
    ```cron
    0 3 * * * pg_dump -h 127.0.0.1 -U bio -d bio -Fc -f "$HOME/sauvegardes/bio-$(date +\%F).dump" && find "$HOME/sauvegardes" -name 'bio-*.dump' -mtime +14 -delete
    ```
3. Teste la commande une fois à la main, puis vérifie le lendemain que le fichier existe.

> Pense aussi à copier régulièrement ces sauvegardes **hors du VPS** (ton ordinateur,
> un stockage externe) : une sauvegarde sur le même serveur ne protège pas si le
> serveur disparaît.

Pour explorer ta base avec une interface graphique : **Adminer**, **pgAdmin**,
**TablePlus** ou **DBeaver** (via un tunnel SSH, ne rends pas PostgreSQL accessible
depuis Internet).

---

## 16. Repartir d'une base PostgreSQL neuve

À faire si pgloader a affiché une erreur, ou si la ligne `(clés étrangères)` de
l'étape 10 n'est pas `OK`. Supprime la base PostgreSQL et recrée-la vide (**ta base
SQLite n'est pas touchée**) :

```bash
sudo -u postgres dropdb --force "$PGBASE"
sudo -u postgres createdb -O bio -E UTF8 -T template0 "$PGBASE"
```

Puis refais les étapes **7 → 8 → 9 → 10**.

> ⚠️ N'utilise **pas** `php artisan migrate:fresh` pour ça : si la configuration est en
> cache ou si une variable manque, elle viderait ta base SQLite au lieu de PostgreSQL.

---

## 17. Problèmes fréquents et solutions

**`command not found` (sqlite3, pgloader, psql…)**
→ L'outil n'est pas installé : étape 3.

**`could not find driver`**
→ L'extension `php-pgsql` manque (étape 3), ou PHP-FPM n'a pas été redémarré. Le PHP
en ligne de commande et celui du site peuvent être différents : vérifie les deux
(`php -m | grep pgsql` et redémarrage de `php8.x-fpm`).

**`password authentication failed for user "bio"`**
→ Le mot de passe dans `PGMDP` ou le `.env` ne correspond pas. Si tu as ouvert une
nouvelle session SSH, les variables sont vides : recolle le bloc de l'étape 2.3 et
vérifie avec `echo "$PGURL"`. Pour changer le mot de passe :
`sudo -u postgres psql -c "ALTER USER bio PASSWORD 'nouveau';"`.

**`connection to server on socket "@127.0.0.1/.s.PGSQL.5432" failed`**
→ Le mot de passe contient un `@` (ou un autre caractère spécial) qui casse l'adresse
`$PGURL`. Remplace-le par un mot de passe de lettres et de chiffres :

```bash
NOUVEAU=$(openssl rand -hex 24); echo "$NOUVEAU"      # note-le
sudo -u postgres psql -c "ALTER USER bio PASSWORD '$NOUVEAU';"
```

puis mets-le dans `PGMDP` et recolle le bloc de l'étape 2.3.

**`connection to server at "127.0.0.1", port 5432 failed: Connection refused`**
→ PostgreSQL n'est pas démarré : `sudo systemctl enable --now postgresql`, puis
vérifie avec `sudo systemctl status postgresql`.

**`database "bio_essai" already exists`**
→ Elle existe d'une tentative précédente : étape 16.

**La ligne `Source SQLite :` de l'étape 8 affiche le fichier du site au lieu de la copie**
→ La configuration est en cache. Lance `php artisan config:clear` et recommence.

**`unable to open database file` / `Permission denied` sur le fichier SQLite**
→ La copie appartient à `root` : `sudo chown "$USER": "$MIGR/bio.sqlite"`.

**Le message d'erreur affiche `Database: $PGBASE` (avec le `$`)**
→ Les variables n'ont pas été remplacées par leur valeur : elles ont été écrites dans
le `.env`, ou la commande a été tapée entre apostrophes `'…'`. Les variables de
l'étape 2.3 ne vont **jamais** dans le `.env` : elles se tapent seulement dans le
terminal. Vérifie avec `grep -n 'PGBASE\|PGMDP' .env` (ça ne doit rien afficher),
remets le bloc `DB_CONNECTION=sqlite` d'origine si besoin, puis
`php artisan config:clear` et relance la commande de l'étape 7 telle quelle.

**`Les tables n'existent pas encore dans PostgreSQL`**
→ L'étape 7 n'a pas été faite, ou sur une autre base : vérifie `echo "$PGBASE"`.

**`Migration pas encore lancée sur SQLite : …`**
→ Le code a été mis à jour, mais pas la base du site. Lance `php artisan migrate`
(sur SQLite, avec le `.env` normal), puis refais une copie (étape 5).

**pgloader : `ERROR Database error 22001: value too long for type character varying(255)`**
**pgloader : `ERROR Database error 22P02: invalid input syntax for type json`**
→ L'étape 8 n'a pas été faite sur cette copie, ou tout n'a pas été corrigé. Relance
l'étape 8, puis étape 16, puis 7 → 9.

**pgloader : `violates foreign key constraint`**
→ Lignes orphelines : étape 8.1, puis étape 16, puis 7 → 9.

**pgloader n'arrive pas à se connecter, alors que `psql "$PGURL"` fonctionne**
→ Certaines versions anciennes de pgloader gèrent mal l'authentification moderne de
PostgreSQL. Utilise la version Docker, plus récente :

```bash
sudo apt install -y docker.io
sudo docker run --rm --network host -v "$MIGR":"$MIGR" ghcr.io/dimitri/pgloader:latest pgloader "$MIGR/migration.load"
```

**`duplicate key value violates unique constraint "xxx_pkey"` quand on crée quelque chose**
→ Compteurs d'id pas recalés : étape 10.2.

**Les heures affichées sont décalées**
→ Ne change pas `APP_TIMEZONE` pendant la migration. Les dates sont copiées telles
quelles (testé, même avec un PostgreSQL réglé sur un autre fuseau).

**La recherche ne trouve pas « Montréal » quand on tape « montreal »**
→ C'était déjà le cas avec SQLite. Pour ignorer les accents, il faut l'extension
`unaccent` de PostgreSQL et une petite adaptation du code de recherche.

**`SQLSTATE[42803]: column "x" must appear in the GROUP BY clause`** (dans du code futur)
→ PostgreSQL est plus strict que SQLite : chaque colonne du `SELECT` doit être dans le
`GROUP BY` ou dans une fonction (`COUNT`, `MAX`…). Les requêtes actuelles du projet
sont conformes.

---

## 18. Aide-mémoire SQLite → PostgreSQL

### En ligne de commande

| Avant (SQLite)                           | Maintenant (PostgreSQL)                          |
| ---------------------------------------- | ------------------------------------------------ |
| `sqlite3 database/database.sqlite`       | `psql "postgresql://bio:MDP@127.0.0.1:5432/bio"` |
| `.tables`                                | `\dt`                                            |
| `.schema users`                          | `\d users`                                       |
| `.quit`                                  | `\q`                                             |
| Sauvegarde : copier le fichier `.sqlite` | `pg_dump … -Fc -f fichier.dump` (étape 15)       |
| Restauration : remettre le fichier       | `pg_restore … fichier.dump`                      |

### Pour écrire du SQL brut (`DB::raw`, `selectRaw`…)

| SQLite                                                  | PostgreSQL                                                |
| ------------------------------------------------------- | --------------------------------------------------------- |
| `LIKE` (ignore les majuscules pour les lettres simples) | `ILIKE` — ou `whereLike()` en Laravel, qui marche partout |
| `julianday('now') - julianday(d)`                       | `EXTRACT(EPOCH FROM (NOW() - d)) / 86400`                 |
| `datetime('now', '-7 days')`                            | `NOW() - INTERVAL '7 days'`                               |
| `strftime('%Y-%m', d)`                                  | `TO_CHAR(d, 'YYYY-MM')`                                   |
| `IFNULL(a, b)`                                          | `COALESCE(a, b)` (marche aussi en SQLite)                 |
| `GROUP_CONCAT(x, ',')`                                  | `STRING_AGG(x, ',')`                                      |
| `RANDOM()`                                              | `RANDOM()` (mais sans seed possible)                      |
| `col ->> '$.cle'` (JSON)                                | `col ->> 'cle'` — ou `where('col->cle', …)` en Laravel    |
| booléens stockés `0` / `1`                              | vrais booléens `true` / `false`                           |
| texte trop long accepté                                 | refusé : respecter la taille de la colonne                |

**Règle d'or** : tant que tu passes par Eloquent / le Query Builder (`where`,
`whereLike`, `upsert`, `insertOrIgnore`, `whereJsonContains`…), Laravel écrit le bon
SQL pour toi et ton code marche sur les deux bases.
