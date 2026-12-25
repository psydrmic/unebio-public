<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $group_id
 * @property int $user_id
 * @property string|null $content
 * @property string|null $image
 * @property array<int, string>|null $images
 * @property string|null $link_url
 * @property string|null $link_title
 * @property string|null $link_description
 * @property string|null $link_image
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['group_id', 'user_id', 'content', 'image', 'images', 'link_url', 'link_title', 'link_description', 'link_image'])]
class GroupPost extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'images' => 'array',
        ];
    }

    /**
     * @return BelongsTo<Group, $this>
     */
    public function group(): BelongsTo
    {
        return $this->belongsTo(Group::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return HasMany<GroupComment, $this>
     */
    public function comments(): HasMany
    {
        return $this->hasMany(GroupComment::class)->oldest();
    }

    /**
     * @return HasMany<GroupPostReaction, $this>
     */
    public function reactions(): HasMany
    {
        return $this->hasMany(GroupPostReaction::class);
    }
}
