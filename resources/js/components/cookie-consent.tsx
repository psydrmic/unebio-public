import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

const STORAGE_KEY = 'cookie-consent';

type ConsentStatus = 'accepted' | 'rejected';

function persistConsent(status: ConsentStatus): void {
    localStorage.setItem(STORAGE_KEY, status);

    // Miroir en cookie pour que le choix soit lisible côté serveur (Blade/SSR)
    // sans dépendre du localStorage, qui n'est accessible qu'au client.
    const maxAge = 365 * 24 * 60 * 60;
    document.cookie = `${STORAGE_KEY}=${status};path=/;max-age=${maxAge};SameSite=Lax`;
}

export function CookieConsent() {
    const { t } = useTranslation('legal');
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (!localStorage.getItem(STORAGE_KEY)) {
            setVisible(true);
        }
    }, []);

    const respond = (status: ConsentStatus): void => {
        persistConsent(status);
        setVisible(false);
    };

    if (!visible) {
        return null;
    }

    return (
        <div
            role="dialog"
            aria-live="polite"
            aria-label={t('cookieBanner.title')}
            className="bg-background fixed inset-x-0 bottom-0 z-50 border-t p-4 shadow-lg sm:p-6"
        >
            <div className="mx-auto flex max-w-4xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-muted-foreground text-sm">
                    {t('cookieBanner.message')}{' '}
                    <Link
                        href="/cookies"
                        className="hover:text-foreground underline underline-offset-2"
                    >
                        {t('cookieBanner.learnMore')}
                    </Link>
                </p>
                <div className="flex shrink-0 gap-2">
                    <Button
                        variant="outline"
                        onClick={() => respond('rejected')}
                    >
                        {t('cookieBanner.reject')}
                    </Button>
                    <Button onClick={() => respond('accepted')}>
                        {t('cookieBanner.accept')}
                    </Button>
                </div>
            </div>
        </div>
    );
}
