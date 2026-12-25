import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import LegalLayout from '@/components/legal-layout';
import i18n from '@/lib/i18n';

export default function PrivacyPolicy() {
    const { t } = useTranslation('legal');

    return (
        <>
            <Head title={t('privacyPolicy.headTitle')} />
            <LegalLayout
                title={t('privacyPolicy.title')}
                updatedAt={t('privacyPolicy.updatedAt')}
            >
                <p>
                    {t('privacyPolicy.introBeforeEm')}{' '}
                    <em>{t('privacyPolicy.introEm')}</em>{' '}
                    {t('privacyPolicy.introAfterEm')}
                </p>

                <h2>{t('privacyPolicy.section1.title')}</h2>
                <p>{t('privacyPolicy.section1.lead')}</p>
                <ul>
                    <li>
                        <strong>
                            {t('privacyPolicy.section1.items.signup.strong')}
                        </strong>{' '}
                        {t('privacyPolicy.section1.items.signup.text')}
                    </li>
                    <li>
                        <strong>
                            {t('privacyPolicy.section1.items.profile.strong')}
                        </strong>{' '}
                        {t('privacyPolicy.section1.items.profile.text')}
                    </li>
                    <li>
                        <strong>
                            {t('privacyPolicy.section1.items.content.strong')}
                        </strong>
                        {t('privacyPolicy.section1.items.content.text')}
                    </li>
                    <li>
                        <strong>
                            {t('privacyPolicy.section1.items.messages.strong')}
                        </strong>{' '}
                        {t('privacyPolicy.section1.items.messages.text')}
                    </li>
                    <li>
                        <strong>
                            {t('privacyPolicy.section1.items.technical.strong')}
                        </strong>{' '}
                        {t('privacyPolicy.section1.items.technical.text')}
                    </li>
                </ul>

                <h2>{t('privacyPolicy.section2.title')}</h2>
                <ul>
                    {(
                        t('privacyPolicy.section2.items', {
                            returnObjects: true,
                        }) as string[]
                    ).map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>
                <p>{t('privacyPolicy.section2.footer')}</p>

                <h2>{t('privacyPolicy.section3.title')}</h2>
                <ul>
                    <li>{t('privacyPolicy.section3.items.activeProfile')}</li>
                    <li>
                        {t('privacyPolicy.section3.items.videosBefore')}
                        <strong>
                            {' '}
                            {t('privacyPolicy.section3.items.videosStrong')}
                        </strong>{' '}
                        {t('privacyPolicy.section3.items.videosAfter')}
                    </li>
                    <li>{t('privacyPolicy.section3.items.deletion')}</li>
                </ul>

                <h2>{t('privacyPolicy.section4.title')}</h2>
                <p>{t('privacyPolicy.section4.body1')}</p>
                <p>{t('privacyPolicy.section4.body2')}</p>
                <h2>{t('privacyPolicy.section5.title')}</h2>
                <p>{t('privacyPolicy.section5.body')}</p>

                <h2>{t('privacyPolicy.section6.title')}</h2>
                <p>{t('privacyPolicy.section6.body1')}</p>
                <p>
                    {t('privacyPolicy.section6.body2Before')}{' '}
                    <a
                        href="https://www.cai.gouv.qc.ca"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {t('privacyPolicy.section6.body2LinkText')}
                    </a>
                    .
                </p>

                <h2>{t('privacyPolicy.section7.title')}</h2>
                <p>{t('privacyPolicy.section7.body')}</p>

                <h2>{t('privacyPolicy.section8.title')}</h2>
                <p>
                    {t('privacyPolicy.section8.contactPrefix')}{' '}
                    <strong></strong>
                </p>

                <h2>{t('privacyPolicy.section9.title')}</h2>
                <p>{t('privacyPolicy.section9.body')}</p>
            </LegalLayout>
        </>
    );
}

PrivacyPolicy.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('legal:privacyPolicy.title'),
            href: '/politique-de-confidentialite',
        },
    ],
});
