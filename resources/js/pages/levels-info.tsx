import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Rss, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';
import { LEVEL_THRESHOLDS } from '@/lib/member-level';

export default function LevelsInfo() {
    const { t } = useTranslation('levelsInfo');
    const { t: tNav } = useTranslation('nav');

    const tiers = [...LEVEL_THRESHOLDS].reverse();

    return (
        <>
            <Head title={t('pageTitle')} />

            <div className="mx-auto w-full max-w-2xl px-4 py-12">
                <Link
                    href="/dashboard"
                    className="text-muted-foreground hover:text-foreground mb-6 inline-flex items-center gap-1.5 text-sm"
                >
                    <ArrowLeft className="h-4 w-4" />
                    {t('backToDashboard')}
                </Link>

                <h1 className="text-2xl font-semibold">{t('title')}</h1>
                <p className="text-muted-foreground mt-2">{t('intro')}</p>

                <div className="mt-6 flex items-start gap-2 rounded-xl border p-4 text-sm">
                    <Rss className="mt-0.5 h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400" />
                    <p>{t('postsExplanation')}</p>
                </div>

                <ol className="mt-6 space-y-2">
                    {tiers.map((tier, index) => (
                        <li
                            key={tier.key}
                            className="flex items-center justify-between gap-3 rounded-xl border p-4"
                        >
                            <div className="flex items-center gap-3">
                                <span className="text-muted-foreground w-6 shrink-0 text-right text-sm font-medium">
                                    {index + 1}
                                </span>
                                <Sparkles className="h-4 w-4 shrink-0 text-fuchsia-700 dark:text-fuchsia-400" />
                                <span className="font-medium">
                                    {tNav(`stats.levels.${tier.key}`)}
                                </span>
                            </div>
                            <span className="text-muted-foreground shrink-0 text-xs whitespace-nowrap">
                                {tier.min === 0
                                    ? t('threshold.zero')
                                    : t('threshold.min', { count: tier.min })}
                            </span>
                        </li>
                    ))}
                </ol>
            </div>
        </>
    );
}

LevelsInfo.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('levelsInfo:pageTitle'),
            href: '/niveaux',
        },
    ],
});
