<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $post_id
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['post_id'])]
class Poll extends Model
{
    /**
     * @return BelongsTo<Post, $this>
     */
    public function post(): BelongsTo
    {
        return $this->belongsTo(Post::class);
    }

    /**
     * @return HasMany<PollOption, $this>
     */
    public function options(): HasMany
    {
        return $this->hasMany(PollOption::class)->orderBy('position');
    }

    /**
     * @return HasMany<PollVote, $this>
     */
    public function votes(): HasMany
    {
        return $this->hasMany(PollVote::class);
    }

    /**
     * Résumé d'un sondage : le nombre de votes par option, le total, et
     * l'option choisie par l'utilisateur donné (s'il y en a une). Utilise
     * les relations `options` et `votes` (à précharger par l'appelant avec
     * `with('options', 'votes')` pour éviter le N+1 sur un fil de
     * publications).
     *
     * @return array{options: array<int, array{id: int, label: string, votes: int}>, myOptionId: int|null, totalVotes: int}
     */
    public static function summaryFor(self $poll, int|string|null $userId): array
    {
        $counts = [];

        foreach ($poll->votes as $vote) {
            $counts[$vote->poll_option_id] = ($counts[$vote->poll_option_id] ?? 0) + 1;
        }

        $myOptionId = $userId !== null
            ? $poll->votes->firstWhere('user_id', $userId)?->poll_option_id
            : null;

        return [
            'options' => $poll->options->map(fn (PollOption $option) => [
                'id' => $option->id,
                'label' => $option->label,
                'votes' => $counts[$option->id] ?? 0,
            ])->all(),
            'myOptionId' => $myOptionId,
            'totalVotes' => $poll->votes->count(),
        ];
    }
}
