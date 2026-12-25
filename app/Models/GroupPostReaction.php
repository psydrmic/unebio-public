<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['group_post_id', 'user_id', 'type'])]
class GroupPostReaction extends Model
{
    public const TYPES = ['like', 'dislike', 'share', 'not_interested'];

    /**
     * Types qui s'excluent mutuellement : choisir l'un retire l'autre
     * (impossible d'aimer et de ne pas aimer la même publication à la fois).
     */
    public const MUTUALLY_EXCLUSIVE = ['like', 'dislike'];

    /**
     * @return BelongsTo<GroupPost, $this>
     */
    public function groupPost(): BelongsTo
    {
        return $this->belongsTo(GroupPost::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Résumé des réactions d'un post de groupe : le compte de chaque
     * type, et celles que l'utilisateur donné a lui-même données.
     *
     * @return array{counts: array<string, int>, mine: array<int, string>}
     */
    public static function summaryFor(GroupPost $post, ?int $userId): array
    {
        $counts = array_fill_keys(self::TYPES, 0);

        foreach ($post->reactions as $reaction) {
            if (isset($counts[$reaction->type])) {
                $counts[$reaction->type]++;
            }
        }

        $mine = $userId
            ? $post->reactions->where('user_id', $userId)->pluck('type')->values()->all()
            : [];

        return ['counts' => $counts, 'mine' => $mine];
    }
}
