import { Loader2 } from 'lucide-react';
import { useEffect, useRef } from 'react';

/**
 * Déclencheur de "page suivante" pour un feed à défilement infini : un div
 * invisible observé par IntersectionObserver, avec une marge pour charger un
 * peu avant que l'utilisateur touche vraiment le bas du feed.
 */
export default function InfiniteScrollSentinel({
    hasMore,
    isLoading,
    failed,
    onLoadMore,
    loadingLabel,
    endLabel,
    retryLabel,
}: {
    hasMore: boolean;
    isLoading: boolean;
    failed: boolean;
    onLoadMore: () => void;
    loadingLabel: string;
    endLabel: string;
    retryLabel: string;
}) {
    const sentinelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!hasMore) return;

        const el = sentinelRef.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    onLoadMore();
                }
            },
            { rootMargin: '600px 0px' },
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [hasMore, onLoadMore]);

    if (!hasMore) {
        return (
            <p className="text-muted-foreground py-6 text-center text-sm">
                {endLabel}
            </p>
        );
    }

    return (
        <div
            ref={sentinelRef}
            className="flex flex-col items-center gap-3 py-6"
        >
            {isLoading && (
                <div className="text-muted-foreground flex items-center gap-2 text-sm">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {loadingLabel}
                </div>
            )}

            {failed && !isLoading && (
                <button
                    type="button"
                    onClick={onLoadMore}
                    className="text-primary text-sm font-medium underline"
                >
                    {retryLabel}
                </button>
            )}
        </div>
    );
}
