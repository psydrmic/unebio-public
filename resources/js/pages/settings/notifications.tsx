import { Head } from '@inertiajs/react';
import { Bell, BellOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Heading from '@/components/heading';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { usePushNotifications } from '@/hooks/use-push-notifications';
import i18n from '@/lib/i18n';
import { edit as editNotifications } from '@/routes/notifications';

export default function Notifications() {
    const { t } = useTranslation('settings');
    const {
        isSupported,
        permission,
        isSubscribed,
        isLoading,
        error,
        subscribe,
        unsubscribe,
    } = usePushNotifications();

    return (
        <>
            <Head title={t('notifications.title')} />

            <h1 className="sr-only">{t('notifications.title')}</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title={t('notifications.title')}
                    description={t('notifications.description')}
                />

                {!isSupported && (
                    <p className="text-muted-foreground text-sm">
                        {t('notifications.unsupported')}
                    </p>
                )}

                {isSupported && permission === 'denied' && (
                    <p className="text-muted-foreground text-sm">
                        {t('notifications.blocked')}
                    </p>
                )}

                {isSupported && permission !== 'denied' && (
                    <div className="flex items-center gap-3">
                        {isSubscribed ? (
                            <Button
                                variant="outline"
                                disabled={isLoading}
                                onClick={() => void unsubscribe()}
                            >
                                <BellOff className="h-4 w-4" />
                                {t('notifications.disable')}
                            </Button>
                        ) : (
                            <Button
                                disabled={isLoading}
                                onClick={() => void subscribe()}
                            >
                                <Bell className="h-4 w-4" />
                                {t('notifications.enable')}
                            </Button>
                        )}
                    </div>
                )}

                {error && (
                    <Alert variant="destructive">
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}
            </div>
        </>
    );
}

Notifications.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('settings:notifications.title'),
            href: editNotifications(),
        },
    ],
});
