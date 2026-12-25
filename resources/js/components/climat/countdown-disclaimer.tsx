import { useTranslation } from 'react-i18next';

export default function CountdownDisclaimer() {
    const { t } = useTranslation('climat');

    return (
        <p className="bg-muted/50 rounded-lg border-l-4 px-4 py-3 text-sm">
            {t('countdownDisclaimer')}
        </p>
    );
}
