<?php

namespace App\Models;

use Database\Factories\ClassifiedAdFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property string $title
 * @property string $category
 * @property string|null $price_type
 * @property string|null $price_amount
 * @property string|null $price_other
 * @property string|null $description
 * @property array<int, string>|null $photos
 * @property string|null $city
 * @property string|null $phone
 * @property string|null $email
 * @property Carbon|null $settled_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'user_id', 'title', 'category', 'price_type', 'price_amount', 'price_other',
    'description', 'photos', 'city', 'phone', 'email', 'settled_at',
])]
class ClassifiedAd extends Model
{
    /** @use HasFactory<ClassifiedAdFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'photos' => 'array',
            'price_amount' => 'decimal:2',
            'settled_at' => 'datetime',
        ];
    }

    /**
     * Vrai si le propriétaire a marqué cette annonce comme conclue.
     * L'annonce reste visible (floutée, sans détails) pendant 30 jours.
     */
    public function isSettled(): bool
    {
        return $this->settled_at !== null;
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return array<int, string>
     */
    public function photoUrls(): array
    {
        return collect($this->photos ?? [])
            ->map(fn (string $path) => str_starts_with($path, 'http')
                ? $path
                : asset('storage/'.$path))
            ->all();
    }

    public function priceLabel(): ?string
    {
        return match ($this->price_type) {
            'free' => 'Gratuit',
            'other' => $this->price_other,
            'monthly' => $this->price_amount !== null
                ? number_format((float) $this->price_amount, 2).' $ / mois'
                : null,
            'weekly' => $this->price_amount !== null
                ? number_format((float) $this->price_amount, 2).' $ / semaine'
                : null,
            'one_time' => $this->price_amount !== null
                ? number_format((float) $this->price_amount, 2).' $'
                : null,
            default => $this->price_amount !== null
                ? number_format((float) $this->price_amount, 2).' $'
                : null,
        };
    }
}
