import { useTranslation } from 'react-i18next';
import AndroidIcon from '@/components/icons/android-icon';
import { useInstallPrompt } from '@/hooks/use-install-prompt';

export default function InstallAppButton({
    className = '',
}: {
    className?: string;
}) {
    const { t } = useTranslation('welcome');
    const { canInstall, promptInstall } = useInstallPrompt();

    if (!canInstall) return null;

    return (
        <button
            type="button"
            onClick={promptInstall}
            className={`inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition sm:px-4 ${className}`}
        >
            <AndroidIcon className="h-4 w-4 text-[#3DDC84]" />
            {t('nav.install')}
        </button>
    );
}
