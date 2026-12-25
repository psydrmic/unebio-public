import { useEffect, useState } from 'react';
import { useLocale } from '@/hooks/use-locale';
import { cn } from '@/lib/utils';
import type { Locale } from '@/lib/i18n';

const NATIVE_NAMES: Record<Locale, string> = {
    fr: 'Français',
    en: 'English',
    es: 'Español',
    zh: '中文',
    ar: 'العربية',
    pt: 'Português',
    it: 'Italiano',
    de: 'Deutsch',
    ru: 'Русский',
    vi: 'Tiếng Việt',
    ht: 'Kreyòl ayisyen',
    tl: 'Tagalog',
    pa: 'ਪੰਜਾਬੀ',
    ur: 'اردو',
    hi: 'हिन्दी',
    bn: 'বাংলা',
    ja: '日本語',
    ko: '한국어',
    pl: 'Polski',
    ro: 'Română',
    el: 'Ελληνικά',
    tr: 'Türkçe',
    fa: 'فارسی',
    nl: 'Nederlands',
    uk: 'Українська',
};

export default function LanguageSwitcher({
    className,
}: {
    className?: string;
}) {
    const { locale, locales, setLocale } = useLocale();

    // Avant l'hydratation, ce <select> est déjà dans le HTML (rendu
    // serveur) mais son onChange n'est pas encore câblé : un choix fait
    // dans cette fenêtre change la valeur du <select> natif sans que
    // React ne le voie, donc sans déclencher setLocale ni le rechargement
    // — la page reste dans l'ancienne langue alors que le menu affiche la
    // nouvelle, ce qui donne l'impression qu'un choix ultérieur "retombe"
    // sur un choix antérieur. On désactive donc le menu jusqu'à ce que ce
    // composant soit monté côté client (son onChange est alors garanti
    // actif, l'attachement des gestionnaires DOM précédant l'exécution
    // des effets).
    const [interactive, setInteractive] = useState(false);
    useEffect(() => setInteractive(true), []);

    return (
        <select
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            disabled={!interactive}
            aria-label="Langue / Language"
            className={cn(
                'rounded-md border bg-transparent px-2 py-1 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-60',
                className,
            )}
        >
            {locales.map((code) => (
                <option key={code} value={code} className="bg-white text-black">
                    {NATIVE_NAMES[code] ?? code.toUpperCase()}
                </option>
            ))}
        </select>
    );
}
