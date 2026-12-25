import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    FlaskConical,
    TrendingDown,
    TrendingUp,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';

export default function HealthManaInfo() {
    const { t } = useTranslation('healthManaInfo');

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

                <div className="mt-8 space-y-6">
                    <section className="rounded-xl border p-5">
                        <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
                            <FlaskConical className="h-5 w-5" />
                            <h2 className="text-lg font-semibold">
                                {t('health.title')}
                            </h2>
                        </div>
                        <p className="mt-2 text-sm">
                            {t('health.description')}
                        </p>
                        <ul className="mt-3 space-y-2 text-sm">
                            <li className="flex items-start gap-2">
                                <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-green-600 dark:text-green-500" />
                                {t('health.up')}
                            </li>
                            <li className="flex items-start gap-2">
                                <TrendingDown className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-500" />
                                {t('health.down')}
                            </li>
                        </ul>
                        <p className="text-muted-foreground mt-3 text-sm italic">
                            {t('health.tip')}
                        </p>
                    </section>

                    <section className="rounded-xl border p-5">
                        <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                            <FlaskConical className="h-5 w-5" />
                            <h2 className="text-lg font-semibold">
                                {t('mana.title')}
                            </h2>
                        </div>
                        <p className="mt-2 text-sm">{t('mana.description')}</p>
                        <ul className="mt-3 space-y-2 text-sm">
                            <li className="flex items-start gap-2">
                                <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-green-600 dark:text-green-500" />
                                {t('mana.up')}
                            </li>
                            <li className="flex items-start gap-2">
                                <TrendingDown className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-500" />
                                {t('mana.down')}
                            </li>
                        </ul>
                        <p className="text-muted-foreground mt-3 text-sm italic">
                            {t('mana.tip')}
                        </p>
                    </section>
                </div>
            </div>
        </>
    );
}

HealthManaInfo.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('healthManaInfo:pageTitle'),
            href: '/points-de-vie-et-mana',
        },
    ],
});
