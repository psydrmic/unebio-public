import { router, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import {
    subscriptionToPayload,
    urlBase64ToUint8Array,
} from '@/lib/push-subscription';

export type PushPermission = NotificationPermission | 'unsupported';

const SUBSCRIBE_TIMEOUT_MS = 15000;

function withTimeout<T>(
    promise: Promise<T>,
    ms: number,
    timeoutError: Error,
): Promise<T> {
    return new Promise<T>((resolve, reject) => {
        const timer = setTimeout(() => reject(timeoutError), ms);

        promise.then(
            (value) => {
                clearTimeout(timer);
                resolve(value);
            },
            (err) => {
                clearTimeout(timer);
                reject(err);
            },
        );
    });
}

export function usePushNotifications() {
    const { vapidPublicKey } = usePage().props;

    const [permission, setPermission] = useState<PushPermission>(
        'Notification' in window ? Notification.permission : 'unsupported',
    );
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isSupported =
        permission !== 'unsupported' &&
        'serviceWorker' in navigator &&
        'PushManager' in window &&
        !!vapidPublicKey;

    useEffect(() => {
        if (!isSupported) return;

        navigator.serviceWorker.ready
            .then((registration) => registration.pushManager.getSubscription())
            .then((subscription) => setIsSubscribed(subscription !== null))
            .catch(() => setIsSubscribed(false));
    }, [isSupported]);

    const subscribe = useCallback(async () => {
        if (!isSupported || !vapidPublicKey) return;

        setIsLoading(true);
        setError(null);

        try {
            const result = await Notification.requestPermission();
            setPermission(result);

            if (result !== 'granted') {
                setError(
                    `Permission refusée par le navigateur (statut : ${result}).`,
                );
                return;
            }

            const registration = await withTimeout(
                navigator.serviceWorker.ready,
                SUBSCRIBE_TIMEOUT_MS,
                new Error('Le service worker ne répond pas (délai dépassé).'),
            );
            const subscription = await withTimeout(
                registration.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
                }),
                SUBSCRIBE_TIMEOUT_MS,
                new Error(
                    "Le service de notifications push n'a pas répondu à temps. " +
                        'Sur Android, ceci nécessite Google Play Services (Firebase) : ' +
                        "vérifiez qu'il est installé, à jour, et non bloqué par " +
                        "l'économiseur de batterie.",
                ),
            );

            await new Promise<void>((resolve) => {
                router.post(
                    '/push-subscriptions',
                    subscriptionToPayload(subscription),
                    {
                        preserveScroll: true,
                        preserveState: true,
                        onSuccess: () => {
                            setIsSubscribed(true);
                            resolve();
                        },
                        onError: (errors) => {
                            setError(
                                "Le serveur a refusé l'abonnement : " +
                                    JSON.stringify(errors),
                            );
                            resolve();
                        },
                    },
                );
            });
        } catch (err) {
            setError(
                err instanceof Error
                    ? `${err.name} : ${err.message}`
                    : "Erreur inconnue lors de l'abonnement.",
            );
        } finally {
            setIsLoading(false);
        }
    }, [isSupported, vapidPublicKey]);

    const unsubscribe = useCallback(async () => {
        setIsLoading(true);

        try {
            const registration = await navigator.serviceWorker.ready;
            const subscription =
                await registration.pushManager.getSubscription();

            if (!subscription) {
                setIsSubscribed(false);
                return;
            }

            const endpoint = subscription.endpoint;
            await subscription.unsubscribe();

            router.delete('/push-subscriptions', {
                data: { endpoint },
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => setIsSubscribed(false),
            });
        } finally {
            setIsLoading(false);
        }
    }, []);

    return {
        isSupported,
        permission,
        isSubscribed,
        isLoading,
        error,
        subscribe,
        unsubscribe,
    };
}
