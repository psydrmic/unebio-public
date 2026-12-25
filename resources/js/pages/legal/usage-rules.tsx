import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import LegalLayout from '@/components/legal-layout';
import i18n from '@/lib/i18n';

export default function UsageRules() {
    const { t } = useTranslation('legal');

    return (
        <>
            <Head title={t('usageRules.headTitle')} />
            <LegalLayout
                title={t('usageRules.title')}
                updatedAt={t('usageRules.updatedAt')}
            >
                <p>{t('usageRules.intro')}</p>

                <h2>{t('usageRules.section1.title')}</h2>
                <p>{t('usageRules.section1.lead')}</p>
                <ul>
                    {(
                        t('usageRules.section1.items', {
                            returnObjects: true,
                        }) as string[]
                    ).map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>

                <h2>{t('usageRules.section2.title')}</h2>
                <p>{t('usageRules.section2.lead')}</p>
                <ul>
                    {(
                        t('usageRules.section2.items', {
                            returnObjects: true,
                        }) as string[]
                    ).map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>

                <h2>{t('usageRules.section3.title')}</h2>
                <p>{t('usageRules.section3.body')}</p>

                <h2>{t('usageRules.section4.title')}</h2>
                <p>{t('usageRules.section4.body')}</p>

                <h2>{t('usageRules.section5.title')}</h2>
                <p>{t('usageRules.section5.lead')}</p>
                <ul>
                    {(
                        t('usageRules.section5.items', {
                            returnObjects: true,
                        }) as string[]
                    ).map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>

                <h2>{t('usageRules.section6.title')}</h2>
                <p>{t('usageRules.section6.body')}</p>

                <h2>{t('usageRules.section7.title')}</h2>
                <p>
                    {t('usageRules.section7.contactPrefix')}{' '}
                    <strong></strong>
                </p>
            </LegalLayout>
        </>
    );
}

UsageRules.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('legal:usageRules.title'),
            href: '/regles-utilisation',
        },
    ],
});
