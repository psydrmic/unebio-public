<?php

namespace App\Models;

use Database\Factories\ConversationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string|null $background_image
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 *
 * @use HasFactory<ConversationFactory>
 */
#[Fillable(['background_image'])]
class Conversation extends Model
{
    /** @use HasFactory<ConversationFactory> */
    use HasFactory;

    /**
     * @return BelongsToMany<User, $this, ConversationUser>
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)
            ->using(ConversationUser::class)
            ->withPivot(['status', 'last_read_at'])
            ->withTimestamps();
    }

    /**
     * @return HasMany<Message, $this>
     */
    public function messages(): HasMany
    {
        return $this->hasMany(Message::class)->oldest();
    }

    /**
     * Le statut ('active' | 'undesirable') de cette conversation pour un utilisateur donné.
     */
    public function statusFor(User $user): string
    {
        return ConversationUser::query()
            ->where('conversation_id', $this->id)
            ->where('user_id', $user->id)
            ->value('status') ?? 'active';
    }

    public function backgroundImageUrl(): ?string
    {
        if (! $this->background_image) {
            return null;
        }

        return str_starts_with($this->background_image, 'http')
            ? $this->background_image
            : asset('storage/'.$this->background_image);
    }
}
