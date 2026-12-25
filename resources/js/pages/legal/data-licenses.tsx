import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import LegalLayout from '@/components/legal-layout';
import i18n from '@/lib/i18n';

export default function DataLicenses() {
    const { t } = useTranslation('legal');

    return (
        <>
            <Head title={t('dataLicenses.headTitle')} />
            <LegalLayout
                title={t('dataLicenses.title')}
                updatedAt={t('dataLicenses.updatedAt')}
            >
                <p>{t('dataLicenses.intro')}</p>

                <h2>{t('dataLicenses.section1.title')}</h2>
                <p>{t('dataLicenses.section1.body')}</p>
                <p>
                    <a
                        href="https://simplemaps.com/data/canada-cities"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                    >
                        {t('dataLicenses.section1.linkText')}
                    </a>
                </p>

                <h2>{t('dataLicenses.section2.title')}</h2>
                <p>{t('dataLicenses.section2.body')}</p>
                <p>
                    <a
                        href="https://github.com/brandonhimpfen/cities-canada"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                    >
                        {t('dataLicenses.section2.linkText')}
                    </a>
                </p>
            </LegalLayout>
        </>
    );
}

DataLicenses.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('legal:dataLicenses.title'),
            href: '/licences-donnees',
        },
    ],
});
