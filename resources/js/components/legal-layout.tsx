import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export default function LegalLayout({
    title,
    updatedAt,
    children,
}: {
    title: string;
    updatedAt: string;
    children: ReactNode;
}) {
    const { t } = useTranslation('legal');
    const { t: tCommon } = useTranslation('common');

    return (
        <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
            <h1 className="mb-1 text-2xl font-bold">{title}</h1>
            <p className="text-muted-foreground mb-8 text-sm">
                {t('layout.lastUpdated', { date: updatedAt })}
            </p>

            <div className="prose prose-neutral dark:prose-invert max-w-none space-y-6 [&_h2]:mt-8 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:leading-relaxed">
                {children}
            </div>

            <div className="text-muted-foreground mt-10 flex flex-wrap gap-x-2 gap-y-1 border-t pt-6 text-xs">
                <Link
                    href="/politique-de-confidentialite"
                    className="hover:underline"
                >
                    {tCommon('footer.privacy')}
                </Link>
                <span aria-hidden>·</span>
                <Link href="/conditions-generales" className="hover:underline">
                    {tCommon('footer.terms')}
                </Link>
                <span aria-hidden>·</span>
                <Link href="/cookies" className="hover:underline">
                    {tCommon('footer.cookies')}
                </Link>
                <span aria-hidden>·</span>
                <Link href="/licences-donnees" className="hover:underline">
                    {tCommon('footer.dataLicenses')}
                </Link>
                <span aria-hidden>·</span>
                <Link href="/regles-utilisation" className="hover:underline">
                    {tCommon('footer.usageRules')}
                </Link>
            </div>
        </div>
    );
}
