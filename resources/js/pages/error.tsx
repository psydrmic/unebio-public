import { Head, Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

type Props = {
    status: number;
    message?: string | null;
};

/**
 * Page générique pour toute erreur HTTP (403, 404, 419, 429, 500, 503...)
 * — voir bootstrap/app.php `withExceptions`. Volontairement autonome (pas
 * de layout applicatif) : une erreur peut survenir avant même qu'on sache
 * si la personne est connectée.
 */
export default function ErrorPage({ status, message }: Props) {
    const { t } = useTranslation('errors');

    const key = t(`codes.${status}.title`, { defaultValue: '' })
        ? String(status)
        : 'default';

    const title = t(`codes.${key}.title`);
    const description = message || t(`codes.${key}.description`);

    return (
        <>
            <Head title={`${status} — ${title}`} />

            <div className="flex min-h-screen items-center justify-center bg-[#EFEDE7] px-4 py-12">
                <div className="w-full max-w-md rounded-2xl border border-[#DEDAD0] bg-white p-8 text-center shadow-sm sm:p-10">
                    <p className="text-sm font-semibold tracking-wide text-[#6B6558]">
                        {status}
                    </p>

                    <h1 className="mt-2 text-2xl font-semibold text-[#1F2620] sm:text-3xl">
                        {title}
                    </h1>

                    <p className="mt-3 text-sm text-[#6B6558]">{description}</p>

                    <Button asChild className="mt-8">
                        <Link href="/">{t('backHome')}</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}
