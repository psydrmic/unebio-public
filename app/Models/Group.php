<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property int $user_id
 * @property string $name
 * @property string $slug
 * @property string|null $description
 * @property string|null $address
 * @property string|null $city
 * @property string|null $phone
 * @property string|null $website
 * @property string|null $opening_hours
 * @property string|null $avatar
 * @property string|null $cover_photo
 * @property int $views_count
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'user_id', 'name', 'slug', 'description', 'address', 'city', 'phone',
    'website', 'opening_hours', 'avatar', 'cover_photo',
])]
class Group extends Model
{
    /**
     * Un nouveau groupe (ou sa suppression) change la liste des URLs
     * publiques : on invalide le sitemap mis en cache plutôt que d'attendre
     * son expiration (1h, voir SitemapController).
     */
    protected static function booted(): void
    {
        static::created(fn () => Cache::forget('sitemap.xml'));
        static::deleted(fn () => Cache::forget('sitemap.xml'));
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * @return HasMany<GroupPost, $this>
     */
    public function posts(): HasMany
    {
        return $this->hasMany(GroupPost::class)->latest();
    }

    /**
     * @return BelongsToMany<User, $this>
     */
    public function followers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'group_followers')->withTimestamps();
    }

    public function isFollowedBy(?int $userId): bool
    {
        if (! $userId) {
            return false;
        }

        return $this->followers()->where('users.id', $userId)->exists();
    }

    public function avatarUrl(): ?string
    {
        if (! $this->avatar) {
            return null;
        }

        return str_starts_with($this->avatar, 'http')
            ? $this->avatar
            : asset('storage/'.$this->avatar);
    }

    public function coverPhotoUrl(): ?string
    {
        if (! $this->cover_photo) {
            return null;
        }

        return str_starts_with($this->cover_photo, 'http')
            ? $this->cover_photo
            : asset('storage/'.$this->cover_photo);
    }

    public function incrementViews(): void
    {
        $this->increment('views_count');
    }

    /**
     * Génère un slug unique à partir du nom, en ajoutant un suffixe
     * numérique (-2, -3, ...) en cas de collision avec un groupe existant.
     */
    public static function generateUniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'groupe';
        $slug = $base;
        $i = 2;

        while (static::query()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }
}
