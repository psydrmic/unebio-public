import { DEFAULT_LOCALE, isSupportedLocale, type Locale } from '@/lib/i18n';

/**
 * Lit la locale envoyée par le serveur dans les props Inertia initiales,
 * avant même que createInertiaApp() ait démarré, pour initialiser i18next
 * de façon synchrone et éviter tout mismatch entre le HTML rendu côté
 * serveur et l'hydratation. Inertia sérialise la page courante dans un
 * <script data-page="app" type="application/json"> juste avant la div
 * racine (voir inertiajs/inertia-laravel's View/Components/App.php) —
 * ce n'est PAS un attribut data-page sur la div elle-même.
 */
export function getInitialLocale(rootId = 'app'): Locale {
    if (typeof document === 'undefined') {
        return DEFAULT_LOCALE;
    }

    const el = document.querySelector(`script[data-page="${rootId}"]`);
    const raw = el?.textContent;

    if (!raw) {
        return DEFAULT_LOCALE;
    }

    try {
        const page = JSON.parse(raw) as { props?: { locale?: unknown } };
        const locale = page.props?.locale;

        return isSupportedLocale(locale) ? locale : DEFAULT_LOCALE;
    } catch {
        return DEFAULT_LOCALE;
    }
}
