<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['group_post_id', 'user_id', 'parent_id', 'content'])]
class GroupComment extends Model
{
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
     * @return BelongsTo<GroupComment, $this>
     */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(GroupComment::class, 'parent_id');
    }

    /**
     * @return HasMany<GroupComment, $this>
     */
    public function replies(): HasMany
    {
        return $this->hasMany(GroupComment::class, 'parent_id');
    }
}
