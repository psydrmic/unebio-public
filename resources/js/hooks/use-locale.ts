import { useTranslation } from 'react-i18next';
import { SUPPORTED_LOCALES, type Locale } from '@/lib/i18n';

const setCookie = (name: string, value: string, days = 365): void => {
    if (typeof document === 'undefined') {
        return;
    }

    const maxAge = days * 24 * 60 * 60;
    document.cookie = `${name}=${value};path=/;max-age=${maxAge};SameSite=Lax`;
};

export type UseLocaleReturn = {
    readonly locale: Locale;
    readonly locales: readonly Locale[];
    readonly setLocale: (locale: Locale) => void;
};

/**
 * Change la langue du site. La bascule recharge la page (plutôt qu'une
 * simple navigation Inertia) car <html lang> et les messages générés
 * côté serveur (validation, flash) dépendent du cookie "locale" lu par
 * le middleware Laravel dès la requête suivante.
 */
export function useLocale(): UseLocaleReturn {
    const { i18n } = useTranslation();

    const setLocale = (locale: Locale): void => {
        if (locale === i18n.language) {
            return;
        }

        setCookie('locale', locale);
        window.location.reload();
    };

    return {
        locale: (i18n.language as Locale) ?? 'fr',
        locales: SUPPORTED_LOCALES,
        setLocale,
    } as const;
}
