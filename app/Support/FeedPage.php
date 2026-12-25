<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Http\Request;

/**
 * Pagination par offset/limite pour les fils à défilement infini. Contrairement
 * à `paginate()`, elle ne fait jamais de `COUNT(*)` : elle demande un élément de
 * plus que nécessaire pour savoir s'il en reste, ce qui reste léger même sur une
 * table qui grossit beaucoup.
 */
class FeedPage
{
    private const MAX_LIMIT = 20;

    /**
     * @template TModel of Model
     * @template TDeclaringModel of Model
     *
     * @param  Builder<TModel>|Relation<TModel, TDeclaringModel, mixed>  $query
     * @param  callable(TModel): mixed  $transform
     * @return array{data: array<int, mixed>, nextOffset: int, hasMore: bool}
     */
    public static function paginate(Builder|Relation $query, Request $request, callable $transform, int $defaultLimit = 10): array
    {
        $offset = max(0, $request->integer('offset'));
        $limit = min(self::MAX_LIMIT, max(1, $request->integer('limit', $defaultLimit)));

        $items = $query->skip($offset)->take($limit + 1)->get();
        $hasMore = $items->count() > $limit;
        $items = $items->take($limit)->values();

        return [
            'data' => $items->map($transform)->values()->all(),
            'nextOffset' => $offset + $items->count(),
            'hasMore' => $hasMore,
        ];
    }
}
