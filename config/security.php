<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Compte tout neuf
    |--------------------------------------------------------------------------
    |
    | Fenêtre (en heures) après l'inscription pendant laquelle un compte est
    | considéré "tout neuf" et soumis aux limites ci-dessous sur certaines
    | actions sociales à fort potentiel d'abus (publications, nouvelles
    | conversations) — le temps que le compte fasse ses preuves. Une fois
    | la fenêtre passée, les limites normales de l'application s'appliquent.
    |
    | Objectif : freiner un script qui viendrait de vérifier son courriel
    | et compléter son profil pour aussitôt publier ou écrire en masse —
    | pas de bloquer un nouveau membre enthousiaste. Les valeurs par défaut
    | sont volontairement généreuses.
    |
    */

    'new_account_hours' => (int) env('SECURITY_NEW_ACCOUNT_HOURS', 24),

    'new_account_daily_post_limit' => (int) env('SECURITY_NEW_ACCOUNT_POST_LIMIT', 10),

    'new_account_daily_conversation_limit' => (int) env('SECURITY_NEW_ACCOUNT_CONVERSATION_LIMIT', 10),

    /*
    |--------------------------------------------------------------------------
    | Vérification du courriel
    |--------------------------------------------------------------------------
    |
    | Délai minimum (en secondes) entre deux renvois du courriel de
    | vérification, pour ne pas gaspiller le quota du forfait Brevo
    | (300 courriels/jour sur le forfait gratuit).
    |
    */

    'verification_resend_cooldown_seconds' => (int) env('SECURITY_VERIFICATION_COOLDOWN', 60),

    /*
    |--------------------------------------------------------------------------
    | Inscription
    |--------------------------------------------------------------------------
    |
    | Nombre de tentatives d'inscription autorisées par adresse IP avant
    | blocage temporaire, et fenêtre de temps (en minutes) sur laquelle ce
    | compte est calculé.
    |
    */

    'registration_max_attempts' => (int) env('SECURITY_REGISTRATION_MAX_ATTEMPTS', 5),

    'registration_decay_minutes' => (int) env('SECURITY_REGISTRATION_DECAY_MINUTES', 1),

    /*
    |--------------------------------------------------------------------------
    | Réinitialisation de mot de passe
    |--------------------------------------------------------------------------
    |
    | Mêmes principes que pour l'inscription, appliqués à la demande de
    | lien de réinitialisation et à sa soumission.
    |
    */

    'password_reset_max_attempts' => (int) env('SECURITY_PASSWORD_RESET_MAX_ATTEMPTS', 5),

    'password_reset_decay_minutes' => (int) env('SECURITY_PASSWORD_RESET_DECAY_MINUTES', 1),

    /*
    |--------------------------------------------------------------------------
    | Téléchargements de la page Climat
    |--------------------------------------------------------------------------
    |
    | La page /climat est publique : ces limites (par heure, par IP)
    | empêchent un script d'aspirer en boucle le CSV ou les images
    | générées quotidiennement, sans gêner un visiteur qui télécharge
    | occasionnellement une donnée ou une image.
    |
    */

    'climat_csv_download_hourly_limit' => (int) env('SECURITY_CLIMAT_CSV_DOWNLOAD_LIMIT', 20),

    'climat_image_download_hourly_limit' => (int) env('SECURITY_CLIMAT_IMAGE_DOWNLOAD_LIMIT', 40),

    /*
    |--------------------------------------------------------------------------
    | Anti-automatisation à l'inscription
    |--------------------------------------------------------------------------
    |
    | Durée minimale (en secondes) entre l'affichage du formulaire
    | d'inscription et sa soumission. Un humain ne remplit jamais un
    | formulaire plus vite que ça ; un script qui rejoue une requête
    | immédiatement, si. Ne s'applique qu'en complément du champ piège
    | (honeypot) — voir CreateNewUser.
    |
    */

    'registration_min_fill_seconds' => (int) env('SECURITY_REGISTRATION_MIN_FILL_SECONDS', 2),

];
