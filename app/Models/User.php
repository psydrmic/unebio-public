<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Auth\MustVerifyEmail as MustVerifyEmailTrait;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Laravel\Sanctum\HasApiTokens;
use NotificationChannels\WebPush\HasPushSubscriptions;
use Throwable;

/**
 * @property int $id
 * @property string $name
 * @property string|null $username
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property string|null $bio
 * @property string|null $avatar
 * @property string|null $cover_photo
 * @property string|null $city
 * @property string|null $favorite_meal
 * @property string|null $favorite_restaurant
 * @property string|null $favorite_music_genre
 * @property string|null $favorite_movie
 * @property string|null $favorite_activity
 * @property string|null $favorite_website
 * @property bool $is_single
 * @property bool $is_public_profile
 * @property array<int, array{title: string, url: string, description: string|null}>|null $website_links
 * @property array<int, string>|null $photos
 * @property string|null $personality_type
 * @property Carbon|null $birth_date
 * @property int|null $height_feet
 * @property int|null $height_inches
 * @property array<int, string>|null $avoid_topics
 * @property string|null $avoid_topics_other
 * @property string|null $relationship_goal
 * @property string|null $meeting_preference
 * @property array<int, string>|null $employment_status
 * @property array<int, string>|null $languages
 * @property array<int, array{species: string, name: string}>|null $pets
 * @property string|null $favorite_video_game
 * @property string|null $favorite_artist
 * @property string|null $favorite_canada_place
 * @property array<int, string>|null $daily_rhythm
 * @property string|null $relationship_radius
 * @property array<int, array{title: string, url: string}>|null $photo_albums
 * @property int $health_points
 * @property int $mana_points
 * @property Carbon|null $last_active_at
 * @property Carbon|null $suspended_at
 * @property Carbon|null $last_seen_at
 * @property Carbon|null $last_data_exported_at
 * @property string|null $suspension_reason
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'name', 'email', 'password', 'username', 'bio', 'avatar', 'cover_photo',
    'city', 'favorite_meal', 'favorite_restaurant', 'favorite_music_genre',
    'favorite_movie', 'favorite_activity', 'favorite_website',
    'is_single', 'is_public_profile', 'website_links', 'photos',
    'personality_type', 'birth_date', 'height_feet', 'height_inches', 'avoid_topics', 'avoid_topics_other',
    'relationship_goal', 'meeting_preference', 'employment_status',
    'languages', 'pets', 'favorite_video_game', 'favorite_artist',
    'favorite_canada_place', 'daily_rhythm', 'relationship_radius', 'photo_albums',
    'health_points', 'mana_points', 'last_active_at',
])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements MustVerifyEmail, PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, HasPushSubscriptions, MustVerifyEmailTrait, Notifiable, PasskeyAuthenticatable, TwoFactorAuthenticatable;

    /**
     * Vrai si le profil a les champs minimaux requis pour utiliser l'app
     * (mêmes conditions que la redirection web vers /complete-profile).
     */
    public function hasCompletedProfile(): bool
    {
        return filled($this->username) && filled($this->city);
    }

    /**
     * Un changement d'opt-in bio publique (ou de username) change la liste
     * des URLs publiques : on invalide le sitemap mis en cache plutôt que
     * d'attendre son expiration (1h, voir SitemapController).
     */
    protected static function booted(): void
    {
        static::updated(function (User $user) {
            if ($user->wasChanged(['is_public_profile', 'username'])) {
                Cache::forget('sitemap.xml');
            }
        });

        static::deleted(fn () => Cache::forget('sitemap.xml'));
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'website_links' => 'array',
            'photos' => 'array',
            'is_single' => 'boolean',
            'is_public_profile' => 'boolean',
            'birth_date' => 'date',
            'avoid_topics' => 'array',
            'employment_status' => 'array',
            'languages' => 'array',
            'last_active_at' => 'datetime',
            'suspended_at' => 'datetime',
            'last_seen_at' => 'datetime',
            'last_data_exported_at' => 'datetime',
            'pets' => 'array',
            'photo_albums' => 'array',
            'daily_rhythm' => 'array',
        ];
    }

    /**
     * @return HasMany<Post, $this>
     */
    public function posts(): HasMany
    {
        return $this->hasMany(Post::class)->latest();
    }

    /**
     * @return HasMany<Discovery, $this>
     */
    public function discoveries(): HasMany
    {
        return $this->hasMany(Discovery::class)->latest();
    }

    /**
     * @return HasMany<ClassifiedAd, $this>
     */
    public function classifiedAds(): HasMany
    {
        return $this->hasMany(ClassifiedAd::class)->latest();
    }

    /**
     * @return HasMany<Video, $this>
     */
    public function videos(): HasMany
    {
        return $this->hasMany(Video::class)->latest();
    }

    /**
     * Les événements locaux organisés par cet utilisateur.
     *
     * @return HasMany<Event, $this>
     */
    public function events(): HasMany
    {
        return $this->hasMany(Event::class)->latest('starts_at');
    }

    /**
     * @return HasMany<EventRsvp, $this>
     */
    public function eventRsvps(): HasMany
    {
        return $this->hasMany(EventRsvp::class);
    }

    /**
     * Les groupes/pages que cet utilisateur a créés.
     *
     * @return HasMany<Group, $this>
     */
    public function groups(): HasMany
    {
        return $this->hasMany(Group::class)->latest();
    }

    /**
     * Les groupes que cet utilisateur suit.
     *
     * @return BelongsToMany<Group, $this>
     */
    public function followedGroups(): BelongsToMany
    {
        return $this->belongsToMany(Group::class, 'group_followers')->withTimestamps();
    }

    /**
     * Les conversations privées auxquelles participe cet utilisateur.
     *
     * @return BelongsToMany<Conversation, $this, ConversationUser>
     */
    public function conversations(): BelongsToMany
    {
        return $this->belongsToMany(Conversation::class)
            ->using(ConversationUser::class)
            ->withPivot(['status', 'last_read_at'])
            ->withTimestamps();
    }

    /**
     * Les messages envoyés par cet utilisateur.
     *
     * @return HasMany<Message, $this>
     */
    public function messages(): HasMany
    {
        return $this->hasMany(Message::class)->latest();
    }

    /**
     * Les signalements que cet utilisateur a soumis contre d'autres membres.
     *
     * @return HasMany<Report, $this>
     */
    public function reportsMade(): HasMany
    {
        return $this->hasMany(Report::class, 'reporter_id');
    }

    /**
     * Les signalements dont cet utilisateur fait l'objet.
     *
     * @return HasMany<Report, $this>
     */
    public function reportsReceived(): HasMany
    {
        return $this->hasMany(Report::class, 'reported_user_id');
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

    /**
     * Calcule l'âge à partir de birth_date. Cette valeur est celle qu'il
     * faut exposer à la Bio publique — jamais birth_date elle-même.
     */
    public function age(): ?int
    {
        return $this->birth_date?->age;
    }

    /**
     * Points de vie affichés : décroît avec les jours d'inactivité depuis
     * la dernière visite enregistrée (recordActivity()).
     */
    public function displayedHealthPoints(): int
    {
        $daysInactive = $this->last_active_at
            ? (int) now()->diffInDays($this->last_active_at)
            : 30;

        return max(0, min(100, $this->health_points - ($daysInactive * 10)));
    }

    /**
     * À appeler à chaque visite : fait remonter la vie d'un cran la première
     * fois qu'on te revoit dans la journée, et marque l'activité du jour.
     */
    public function recordActivity(): void
    {
        if ($this->last_active_at?->isToday()) {
            return;
        }

        $this->health_points = min(100, $this->health_points + 5);
        $this->last_active_at = Carbon::now();
        $this->save();
    }

    /**
     * Perte de mana quand on démarre trop de nouvelles conversations
     * (1% par nouvelle conversation lancée dans la journée).
     */
    public function loseMana(int $amount = 1): void
    {
        $this->mana_points = max(0, $this->mana_points - $amount);
        $this->save();
    }

    /**
     * Gain de mana pour une contribution positive (publication, découverte,
     * petite annonce).
     */
    public function gainMana(int $amount = 2): void
    {
        $this->mana_points = max(0, min(100, $this->mana_points + $amount));
        $this->save();
    }

    public function heightLabel(): ?string
    {
        if ($this->height_feet === null) {
            return null;
        }

        return $this->height_feet."'".($this->height_inches ?? 0).'"';
    }

    /**
     * Vrai si cet utilisateur a accès à la section /admin — déterminé par
     * comparaison avec l'email défini dans .env (ADMIN_EMAIL), jamais codé
     * en dur dans le code source.
     */
    public function isAdmin(): bool
    {
        $adminEmail = config('admin.email');

return $adminEmail !== null
    && $this->email === $adminEmail
    && $this->hasVerifiedEmail();
    }

    public function isSuspended(): bool
    {
        return $this->suspended_at !== null;
    }

    /**
     * En ligne si vu au cours des 5 dernières minutes.
     */
    public function isOnline(): bool
    {
        return $this->last_seen_at !== null && $this->last_seen_at->gt(now()->subMinutes(5));
    }

    /**
     * Envoie la notification de vérification de courriel (inscription ou
     * renvoi manuel). Ne laisse jamais une panne du service d'envoi
     * (Brevo indisponible, quota dépassé, etc.) remonter comme une erreur
     * 500 — l'action appelante (inscription, renvoi) doit rester
     * fonctionnelle même si le courriel ne part pas ; l'échec est
     * simplement journalisé pour investigation.
     */
    public function sendEmailVerificationNotification(): void
    {
        try {
            $this->notify(new VerifyEmail);
        } catch (Throwable $e) {
            Log::error('Échec de l\'envoi du courriel de vérification.', [
                'user_id' => $this->id,
                'message' => $e->getMessage(),
            ]);
        }
    }

    /**
     * Vrai pour un compte créé il y a moins de `security.new_account_hours`
     * — utilisé pour appliquer des limites plus strictes à certaines
     * actions sociales le temps que le compte fasse ses preuves.
     */
    public function isNewAccount(): bool
    {
        return $this->created_at !== null
            && $this->created_at->gt(now()->subHours((int) config('security.new_account_hours', 24)));
    }
}
