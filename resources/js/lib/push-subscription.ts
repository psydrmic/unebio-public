// Le VAPID public key est fourni en base64url par le backend, mais
// l'API PushManager attend un Uint8Array.
export function urlBase64ToUint8Array(
    base64String: string,
): Uint8Array<ArrayBuffer> {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding)
        .replace(/-/g, '+')
        .replace(/_/g, '/');

    const rawData = atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }

    return outputArray;
}

export function subscriptionToPayload(subscription: PushSubscription) {
    const json = subscription.toJSON();

    return {
        endpoint: json.endpoint as string,
        keys: {
            p256dh: json.keys?.p256dh as string,
            auth: json.keys?.auth as string,
        },
    };
}
