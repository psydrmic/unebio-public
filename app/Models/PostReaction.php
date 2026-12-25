<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $post_id
 * @property int $user_id
 * @property string $type
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['post_id', 'user_id', 'type'])]
class PostReaction extends Model
{
    public const TYPES = ['like', 'dislike', 'share', 'not_interested'];

    /**
     * Types qui s'excluent mutuellement : choisir l'un retire l'autre
     * (impossible d'aimer et de ne pas aimer la même publication à la fois).
     */
    public const MUTUALLY_EXCLUSIVE = ['like', 'dislike'];

    /**
     * @return BelongsTo<Post, $this>
     */
    public function post(): BelongsTo
    {
        return $this->belongsTo(Post::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Compteurs par type + liste des types choisis par l'utilisateur donné,
     * pour une publication. Utilise la relation `reactions` (à précharger
     * par l'appelant avec `with('reactions')` pour éviter le N+1 sur un
     * fil de publications).
     *
     * @return array{counts: array<string, int>, mine: array<int, string>}
     */
    public static function summaryFor(Post $post, int|string|null $userId): array
    {
        $counts = array_fill_keys(self::TYPES, 0);

        foreach ($post->reactions as $reaction) {
            if (isset($counts[$reaction->type])) {
                $counts[$reaction->type]++;
            }
        }

        $mine = $userId !== null
            ? $post->reactions->where('user_id', $userId)->pluck('type')->values()->all()
            : [];

        return ['counts' => $counts, 'mine' => $mine];
    }
}
