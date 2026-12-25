import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

const GROUPES = [
    { fr: 'Températures', en: 'Temperatures', debut: 'anomalie' },
    { fr: 'Océans, gaz et nature', en: 'Oceans, gases and nature', debut: 'nino34' },
    { fr: 'Pétrole et énergie', en: 'Oil and energy', debut: 'compteur-rystad' },
    { fr: 'Ressources minérales', en: 'Mineral resources', debut: 'ressources-minerales' },
    { fr: 'Numérique', en: 'Digital', debut: 'centres-donnees' },
    { fr: 'Eau', en: 'Water', debut: 'eau-douce' },
    { fr: 'Glaces et neige', en: 'Ice and snow', debut: 'cryosphere' },
    { fr: 'Général', en: 'General', debut: 'pollution' },
];

export default function TableOfContents({ ids }: { ids: string[] }) {
    const { t, i18n } = useTranslation('climat');

    // Au rendu serveur et à l'hydratation, tous les liens sont affichés ;
    // une fois dans le navigateur, on retire ceux dont la section n'existe pas
    // ou est vide (données absentes, composant non installé).
    const [available, setAvailable] = useState<string[]>(ids);
    const [showTop, setShowTop] = useState(false);

    useEffect(() => {
        setAvailable(
            ids.filter((id) => {
                const element = document.getElementById(id);

                return element !== null && element.childElementCount > 0;
            }),
        );
    }, [ids]);

    // Défilement doux vers les ancres, sauf si la personne demande moins
    // d'animations dans son système.
    useEffect(() => {
        const reduce = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        if (!reduce) {
            document.documentElement.style.scrollBehavior = 'smooth';
        }

        return () => {
            document.documentElement.style.scrollBehavior = '';
        };
    }, []);

    useEffect(() => {
        const onScroll = () => setShowTop(window.scrollY > 600);

        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    if (available.length === 0) {
        return null;
    }

    return (
        <>
            <nav aria-label={t('toc.ariaLabel')}>
                <details open className="bg-muted/30 rounded-lg border p-4">
                    <summary className="cursor-pointer font-semibold">
                        {t('toc.title')}
                    </summary>
                    <div className="mt-3 grid gap-6 text-sm sm:grid-cols-2 lg:grid-cols-3">
                        {GROUPES.map((groupe, g) => {
                            // Chaque thème commence à son entrée « debut » et finit avant le thème suivant.
                            const debut = g === 0 ? 0 : ids.indexOf(groupe.debut);
                            const suivant = GROUPES[g + 1];
                            const fin = suivant ? ids.indexOf(suivant.debut) : ids.length;
                            const liens = available.filter((id) => {
                                const i = ids.indexOf(id);

                                return i >= debut && i < fin;
                            });

                            if (liens.length === 0) {
                                return null;
                            }

                            return (
                                <div key={groupe.debut}>
                                    <p className="mb-2 border-b pb-1 font-semibold">
                                        {i18n.language.startsWith('fr') ? groupe.fr : groupe.en}
                                    </p>
                                    <ol
                                        className="list-decimal pl-6"
                                        start={available.indexOf(liens[0]) + 1}
                                    >
                                        {liens.map((id) => (
                                            <li key={id} className="py-0.5">
                                                <a
                                                    href={`#${id}`}
                                                    className="underline-offset-2 hover:underline"
                                                >
                                                    {t(`toc.labels.${id}`)}
                                                </a>
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                            );
                        })}
                    </div>
                </details>
            </nav>

            {showTop && (
                <button
                    type="button"
                    onClick={() =>
                        window.scrollTo({
                            top: 0,
                            behavior: window.matchMedia(
                                '(prefers-reduced-motion: reduce)',
                            ).matches
                                ? 'auto'
                                : 'smooth',
                        })
                    }
                    className="bg-background hover:bg-muted fixed right-4 bottom-4 z-40 rounded-full border px-3 py-2 text-xs shadow-md"
                >
                    ↑ {t('toc.backToTop')}
                </button>
            )}
        </>
    );
}
