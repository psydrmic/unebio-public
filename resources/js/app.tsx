import { createInertiaApp } from '@inertiajs/react';
import { CookieConsent } from '@/components/cookie-consent';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import { initI18n } from '@/lib/i18n';
import { getInitialLocale } from '@/lib/initial-locale';
import { registerServiceWorker } from '@/lib/register-service-worker';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

async function bootstrap(): Promise<void> {
    // Doit être attendu avant createInertiaApp() : le rendu initial (et
    // l'hydratation SSR) dépend de la langue déjà résolue.
    await initI18n(getInitialLocale());

    await createInertiaApp({
        title: (title) => (title ? `${title} - ${appName}` : appName),
        layout: (name) => {
            switch (true) {
                case name === 'welcome':
                    return null;
                case name === 'live':
                    return null;
                case name.startsWith('auth/'):
                    return AuthLayout;
                case name.startsWith('settings/'):
                    return [AppLayout, SettingsLayout];
                default:
                    return AppLayout;
            }
        },
        strictMode: true,
        withApp(app) {
            return (
                <TooltipProvider delayDuration={0}>
                    {app}
                    <Toaster />
                    <CookieConsent />
                </TooltipProvider>
            );
        },
        progress: {
            color: '#4B5563',
        },
    });

    // This will set light / dark mode on load...
    initializeTheme();

    registerServiceWorker();
}

void bootstrap();
