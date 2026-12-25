import { useCallback, useEffect, useRef, useState } from 'react';
import type { FeedPage } from '@/types/post';

/**
 * Défilement infini générique pour un feed paginé côté serveur par
 * offset/limite (voir `App\Support\FeedPage`). Ajoute un délai minimum
 * d'affichage du chargement (2-3s) pour que l'état reste perceptible même
 * sur une requête rapide, plutôt qu'un simple flash.
 */
export function useInfiniteFeed<T>(
    url: string,
    initialPage: FeedPage<T>,
    limit = 5,
) {
    const [items, setItems] = useState<T[]>(initialPage.data);
    const [nextOffset, setNextOffset] = useState(initialPage.nextOffset);
    const [hasMore, setHasMore] = useState(initialPage.hasMore);
    const [isLoading, setIsLoading] = useState(false);
    const [failed, setFailed] = useState(false);
    const loadingRef = useRef(false);

    const loadMore = useCallback(async () => {
        if (loadingRef.current || !hasMore) return;

        loadingRef.current = true;
        setIsLoading(true);
        setFailed(false);

        const minVisibleMs = 2000 + Math.random() * 1000;
        const startedAt = Date.now();

        try {
            const separator = url.includes('?') ? '&' : '?';
            const response = await fetch(
                `${url}${separator}offset=${nextOffset}&limit=${limit}`,
                { headers: { Accept: 'application/json' } },
            );

            if (!response.ok) {
                throw new Error(`Failed to load more (${response.status})`);
            }

            const page: FeedPage<T> = await response.json();

            const elapsed = Date.now() - startedAt;
            if (elapsed < minVisibleMs) {
                await new Promise((resolve) =>
                    setTimeout(resolve, minVisibleMs - elapsed),
                );
            }

            setItems((prev) => [...prev, ...page.data]);
            setNextOffset(page.nextOffset);
            setHasMore(page.hasMore);
        } catch {
            setFailed(true);
        } finally {
            loadingRef.current = false;
            setIsLoading(false);
        }
    }, [url, nextOffset, limit, hasMore]);

    // Un nouveau chargement initial (ex : changement de tri) remplace l'état
    // accumulé plutôt que de s'y ajouter.
    useEffect(() => {
        setItems(initialPage.data);
        setNextOffset(initialPage.nextOffset);
        setHasMore(initialPage.hasMore);
        setFailed(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialPage]);

    return { items, hasMore, isLoading, failed, loadMore };
}
