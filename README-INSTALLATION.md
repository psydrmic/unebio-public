# Installation — Système de conversations privées

## 1. Copier les fichiers dans ton projet

Décompresse l'archive à la racine de `mon-projet` (elle respecte déjà l'arborescence),
en écrasant les fichiers suivants qui existent déjà :

- `app/Models/User.php` (2 relations ajoutées : `conversations()`, `messages()`)
- `routes/web.php` (5 routes `conversations.*` ajoutées)
- `resources/js/components/app-sidebar.tsx` (item "Conversations" ajouté)
- `resources/js/pages/dashboard.tsx` (bouton "Écrire" + lien "Trouver des relations")
- `resources/js/pages/relations.tsx` (bouton "Écrire" sur chaque membre)

Et ajoute les nouveaux fichiers :

- `database/migrations/2026_09_11_000001_create_conversations_table.php`
- `database/migrations/2026_09_11_000002_create_conversation_user_table.php`
- `database/migrations/2026_09_11_000003_create_messages_table.php`
- `app/Models/Conversation.php`
- `app/Models/Message.php`
- `app/Http/Controllers/ConversationController.php`
- `resources/js/pages/conversations/index.tsx`
- `resources/js/pages/conversations/show.tsx`

## 2. Lancer la migration

```bash
php artisan migrate
```

## 3. Régénérer les helpers Wayfinder (optionnel)

Le projet utilise Wayfinder (les dossiers `resources/js/actions` et `resources/js/routes`
générés automatiquement). Les nouvelles pages utilisent des URLs en dur (`/conversations`,
`/conversations/{id}/messages`, etc.) donc **ce n'est pas obligatoire**. Si tu veux quand
même avoir des helpers typés (`conversations.index()`, etc.) pour rester cohérent avec le
reste du code, relance la génération :

```bash
php artisan wayfinder:generate
```

Puis remplace les chaînes `'/conversations'` etc. par les fonctions générées si tu le souhaites.

## 4. Vérifier

- `/dashboard` : chaque vignette a maintenant un bouton **Écrire**.
- `/relations` : chaque membre a aussi un bouton **Écrire**.
- Barre latérale : nouvel item **Conversations**.
- `/conversations` : liste avec deux onglets **Actives** / **Non désirées**.
- Dans une conversation, un bouton en haut à droite permet de la
  **marquer comme non désirée** (ou de la remettre en actif) — l'autre
  personne n'est jamais affectée par ce choix, ce n'est pas un bannissement.

## Comportement du système "non désiré"

- Le statut (`active` / `undesirable`) est stocké **par utilisateur** dans la table
  pivot `conversation_user`, pas au niveau de la conversation elle-même.
- Marquer quelqu'un comme non désiré ne change **que ta propre vue** : la personne
  peut continuer à t'écrire normalement, et te voit toujours dans ses conversations actives.
- Le nom et l'avatar restent visibles dans l'onglet "Non désirées" — rien n'est masqué,
  seulement rangé ailleurs.
- Si tu écris à nouveau à quelqu'un que tu avais mis de côté, la conversation
  redevient automatiquement active pour toi.
