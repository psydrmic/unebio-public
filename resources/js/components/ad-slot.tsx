import { useEffect, useId, useRef } from 'react';

declare global {
    interface Window {
        adsbygoogle?: unknown[];
    }
}

const ADSENSE_CLIENT_ID = import.meta.env.VITE_ADSENSE_CLIENT_ID as
    | string
    | undefined;

let scriptLoadPromise: Promise<void> | null = null;

/**
 * Charge le script AdSense une seule fois pour toute la session, seulement
 * quand un premier AdSlot est réellement monté (jamais sur les pages qui
 * n'affichent pas de pub).
 */
function loadAdSenseScript(clientId: string): Promise<void> {
    if (!scriptLoadPromise) {
        scriptLoadPromise = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.async = true;
            script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
            script.crossOrigin = 'anonymous';
            script.onload = () => resolve();
            script.onerror = () =>
                reject(new Error('AdSense script failed to load'));
            document.head.appendChild(script);
        });
    }

    return scriptLoadPromise;
}

/**
 * Emplacement publicitaire Google AdSense.
 *
 * IMPORTANT — vie privée : à n'utiliser que sur des pages réellement
 * publiques (accueil, page Bio publique, pages légales...). Ne jamais
 * placer ce composant sur une page qui affiche des données privées ou
 * réservées aux membres connectés (feed, relations, conversations,
 * paramètres, etc.) : le réseau publicitaire ne doit jamais avoir de
 * visibilité sur ce contenu.
 *
 * Sans VITE_ADSENSE_CLIENT_ID défini, ce composant ne rend rien : aucune
 * requête tierce n'est faite tant que l'identifiant éditeur n'est pas
 * configuré.
 */
export default function AdSlot({
    slot,
    format = 'auto',
    className,
}: {
    /** Identifiant du bloc d'annonce, créé dans le tableau de bord AdSense. */
    slot: string;
    format?: string;
    className?: string;
}) {
    const insRef = useRef<HTMLModElement>(null);
    const id = useId();

    useEffect(() => {
        if (!ADSENSE_CLIENT_ID) return;

        let cancelled = false;

        loadAdSenseScript(ADSENSE_CLIENT_ID)
            .then(() => {
                if (cancelled) return;
                (window.adsbygoogle ??= []).push({});
            })
            .catch(() => {
                // Bloqueur de pub ou réseau indisponible : on laisse
                // simplement l'emplacement vide plutôt que de faire planter
                // la page.
            });

        return () => {
            cancelled = true;
        };
    }, [id]);

    if (!ADSENSE_CLIENT_ID) return null;

    return (
        <ins
            ref={insRef}
            className={`adsbygoogle block ${className ?? ''}`}
            style={{ display: 'block' }}
            data-ad-client={ADSENSE_CLIENT_ID}
            data-ad-slot={slot}
            data-ad-format={format}
            data-full-width-responsive="true"
        />
    );
}
