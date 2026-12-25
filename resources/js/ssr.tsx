import { createInertiaApp } from '@inertiajs/react';
import createServer from '@inertiajs/react/server';
import ReactDOMServer from 'react-dom/server';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { CookieConsent } from '@/components/cookie-consent';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initI18n } from '@/lib/i18n';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createServer(async (page) => {
    // Le rendu serveur reçoit déjà les props de la page (dont "locale")
    // avant tout rendu React : on peut donc initialiser i18next avant
    // de démarrer le rendu, pour un HTML identique à celui de
    // l'hydratation.
    await initI18n(
        (page.props as { locale?: unknown } | undefined)?.locale as string,
    );

    return createInertiaApp({
        page,
        render: ReactDOMServer.renderToString,
        title: (title) => (title ? `${title} - ${appName}` : appName),
        resolve: (name) =>
            resolvePageComponent(
                `./pages/${name}.tsx`,
                import.meta.glob('./pages/**/*.tsx'),
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ).then((module: any) => module.default),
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
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setup: (options: any) => {
            const { App, props } = options;

            return (
                <TooltipProvider delayDuration={0}>
                    <App {...props} />
                    <Toaster />
                    <CookieConsent />
                </TooltipProvider>
            );
        },
    });
});
