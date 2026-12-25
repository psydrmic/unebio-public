import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import LegalLayout from '@/components/legal-layout';
import i18n from '@/lib/i18n';

export default function Terms() {
    const { t } = useTranslation('legal');

    return (
        <>
            <Head title={t('terms.headTitle')} />
            <LegalLayout
                title={t('terms.title')}
                updatedAt={t('terms.updatedAt')}
            >
                <p>{t('terms.intro')}</p>

                <h2>{t('terms.section1.title')}</h2>
                <p>{t('terms.section1.body')}</p>

                <h2>{t('terms.section2.title')}</h2>
                <ul>
                    {(
                        t('terms.section2.items', {
                            returnObjects: true,
                        }) as string[]
                    ).map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>

                <h2>{t('terms.section3.title')}</h2>
                <p>{t('terms.section3.body1')}</p>
                <p>{t('terms.section3.body2')}</p>
                <ul>
                    {(
                        t('terms.section3.items', {
                            returnObjects: true,
                        }) as string[]
                    ).map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>

                <h2>{t('terms.section4.title')}</h2>
                <p>{t('terms.section4.body')}</p>

                <h2>{t('terms.section5.title')}</h2>
                <p>{t('terms.section5.body')}</p>

                <h2>{t('terms.section6.title')}</h2>
                <p>{t('terms.section6.lead')}</p>
                <ul>
                    {(
                        t('terms.section6.items', {
                            returnObjects: true,
                        }) as string[]
                    ).map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>

                <h2>{t('terms.section7.title')}</h2>
                <p>{t('terms.section7.body')}</p>

                <h2>{t('terms.section8.title')}</h2>
                <p>{t('terms.section8.body')}</p>

                <h2>{t('terms.section9.title')}</h2>
                <p>{t('terms.section9.body')}</p>

                <h2>{t('terms.section10.title')}</h2>
                <p>{t('terms.section10.body')}</p>

                <h2>{t('terms.section11.title')}</h2>
                <p>
                    {t('terms.section11.contactPrefix')}{' '}
                    <strong></strong>
                </p>
            </LegalLayout>
        </>
    );
}

Terms.layout = () => ({
    breadcrumbs: [
        { title: i18n.t('legal:terms.title'), href: '/conditions-generales' },
    ],
});
