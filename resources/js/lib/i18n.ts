import i18n, { type Resource } from 'i18next';
import { initReactI18next } from 'react-i18next';

export const SUPPORTED_LOCALES = [
    'fr',
    'en',
    'es',
    'zh',
    'ar',
    'pt',
    'it',
    'de',
    'ru',
    'vi',
    'ht',
    'tl',
    'pa',
    'ur',
    'hi',
    'bn',
    'ja',
    'ko',
    'pl',
    'ro',
    'el',
    'tr',
    'fa',
    'nl',
    'uk',
] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'fr';

/**
 * Toutes les langues déclarent les mêmes espaces de nom (un fichier JSON
 * par domaine, ex. "bio-edit.json" -> namespace "bioEdit"). Plutôt que
 * d'importer les ~575 fichiers un par un (25 langues x 23 fichiers), on
 * les charge dynamiquement avec import.meta.glob : ajouter une langue
 * ne demande alors que de créer son dossier resources/js/locales/<code>/
 * et de l'ajouter à SUPPORTED_LOCALES ci-dessus.
 */
const localeModules = import.meta.glob('../locales/*/*.json', {
    eager: true,
}) as Record<string, { default: Record<string, unknown> }>;

function toCamelCase(kebabCase: string): string {
    return kebabCase.replace(/-([a-z])/g, (_, letter: string) =>
        letter.toUpperCase(),
    );
}

const resources: Resource = {};

for (const path in localeModules) {
    const match = /\/locales\/([a-z]+)\/([\w-]+)\.json$/.exec(path);
    if (!match) continue;

    const [, locale, fileName] = match;
    const namespace = toCamelCase(fileName);

    (resources[locale] ??= {})[namespace] = localeModules[path]
        .default as Resource[string][string];
}

const NAMESPACES = Object.keys(resources[DEFAULT_LOCALE] ?? {});

export function isSupportedLocale(value: unknown): value is Locale {
    return (
        typeof value === 'string' &&
        (SUPPORTED_LOCALES as readonly string[]).includes(value)
    );
}

/**
 * Initialise (ou met à jour) i18next avec la locale fournie. Doit être
 * attendu avant le premier rendu, côté client comme côté serveur, pour
 * que le HTML du SSR et l'hydratation client correspondent exactement
 * (sinon React se plaint d'un mismatch).
 *
 * i18next.init()/changeLanguage() renvoient une promesse même quand les
 * ressources sont déjà en mémoire (comme ici) : les attendre garantit que
 * i18n.language reflète bien la locale demandée dès le retour de cet
 * appel, avant que quoi que ce soit ne lise une traduction.
 */
export async function initI18n(locale: string): Promise<typeof i18n> {
    const resolvedLocale = isSupportedLocale(locale) ? locale : DEFAULT_LOCALE;

    if (!i18n.isInitialized) {
        await i18n.use(initReactI18next).init({
            resources,
            lng: resolvedLocale,
            fallbackLng: DEFAULT_LOCALE,
            ns: NAMESPACES,
            defaultNS: 'common',
            interpolation: { escapeValue: false },
            react: { useSuspense: false },
        });
    } else if (i18n.language !== resolvedLocale) {
        await i18n.changeLanguage(resolvedLocale);
    }

    return i18n;
}

export default i18n;
