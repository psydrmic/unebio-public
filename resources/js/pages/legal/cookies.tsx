import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import LegalLayout from '@/components/legal-layout';
import i18n from '@/lib/i18n';

export default function Cookies() {
    const { t } = useTranslation('legal');

    const rows = t('cookies.section2.table.rows', {
        returnObjects: true,
    }) as { name: string; purpose: string; duration: string }[];

    return (
        <>
            <Head title={t('cookies.headTitle')} />
            <LegalLayout
                title={t('cookies.title')}
                updatedAt={t('cookies.updatedAt')}
            >
                <p>{t('cookies.intro')}</p>

                <h2>{t('cookies.section1.title')}</h2>
                <p>{t('cookies.section1.body')}</p>

                <h2>{t('cookies.section2.title')}</h2>
                <table className="w-full border-collapse text-sm">
                    <thead>
                        <tr className="border-b text-left">
                            <th className="py-2 pr-4">
                                {t('cookies.section2.table.headers.name')}
                            </th>
                            <th className="py-2 pr-4">
                                {t('cookies.section2.table.headers.purpose')}
                            </th>
                            <th className="py-2">
                                {t('cookies.section2.table.headers.duration')}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, index) => (
                            <tr
                                key={row.name}
                                className={
                                    index < rows.length - 1
                                        ? 'border-b align-top'
                                        : 'align-top'
                                }
                            >
                                <td className="py-2 pr-4 font-mono text-xs">
                                    {row.name}
                                </td>
                                <td className="py-2 pr-4">{row.purpose}</td>
                                <td className="py-2">{row.duration}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <h2>{t('cookies.section3.title')}</h2>
                <p>{t('cookies.section3.body')}</p>

                <h2>{t('cookies.section4.title')}</h2>
                <p>{t('cookies.section4.body')}</p>

                <h2>{t('cookies.section5.title')}</h2>
                <p>
                    {t('cookies.section5.contactPrefix')}{' '}
                    <strong></strong>
                </p>
            </LegalLayout>
        </>
    );
}

Cookies.layout = () => ({
    breadcrumbs: [{ title: i18n.t('legal:cookies.title'), href: '/cookies' }],
});
