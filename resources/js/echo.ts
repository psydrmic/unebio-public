import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

declare global {
    interface Window {
        Pusher: typeof Pusher;
        Echo: Echo<'reverb'>;
    }
}

// Cette initialisation touche à `window`, qui n'existe pas côté serveur
// (rendu SSR via Node.js) — on ne l'exécute donc que dans un vrai
// navigateur. Les composants qui utilisent `echo` ne le font que dans
// des useEffect, jamais pendant le rendu initial, donc l'exporter comme
// `undefined` côté serveur est sans danger.
if (typeof window !== 'undefined') {
    window.Pusher = Pusher;

    window.Echo = new Echo<'reverb'>({
        broadcaster: 'reverb',
        key: import.meta.env.VITE_REVERB_APP_KEY,
        wsHost: import.meta.env.VITE_REVERB_HOST,
        wsPort: import.meta.env.VITE_REVERB_PORT ?? 80,
        wssPort: import.meta.env.VITE_REVERB_PORT ?? 443,
        forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? 'https') === 'https',
        enabledTransports: ['ws', 'wss'],
    });
}

export default typeof window !== 'undefined'
    ? window.Echo
    : (undefined as unknown as Echo<'reverb'>);
