import { Link, usePage, router, Form } from '@inertiajs/react';
import PostController from '@/actions/App/Http/Controllers/PostController';
import PostItem from '@/components/post-item';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
    Link2,
    MapPin,
    Sparkles,
    Heart,
    UtensilsCrossed,
    Music,
    Clapperboard,
    Compass,
    Globe,
    Pencil,
    Briefcase,
    MessageCircle,
    Camera,
    X,
    ChevronLeft,
    ChevronRight,
    Brain,
    Cake,
    HeartHandshake,
    Video,
    Tag,
    Gamepad2,
    Mic2,
    Landmark,
    Clock,
    Radar,
    PawPrint,
    Images,
    Languages as LanguagesIcon,
    Ruler,
    Rss,
    Building2,
    Home,
    FlaskConical,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { FeedPage, Post } from '@/types';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';
import InfiniteScrollSentinel from '@/components/infinite-scroll-sentinel';
import { useInfiniteFeed } from '@/hooks/use-infinite-feed';
import SeoHead from '@/components/seo-head';
import { MemberBadge } from '@/components/member-badge';

type BioLink = {
    title: string;
    url: string;
    description?: string;
};

type PersonalityType = 'introvert' | 'extrovert' | 'ambivert';
type RelationshipGoal = 'new_relationships' | 'not_looking';
type MeetingPreference = 'in_person' | 'virtual' | 'both';

type Pet = {
    species: string;
    name: string;
};

type PhotoAlbum = {
    title: string;
    url: string;
};

type BioUser = {
    id: number;
    name: string;
    username: string;
    avatarUrl: string;
    coverPhotoUrl?: string | null;
    bio?: string;
    joinedYear?: number;
    city?: string;
    favoriteMeal?: string;
    favoriteRestaurant?: string;
    favoriteMusicGenre?: string;
    favoriteMovie?: string;
    favoriteActivity?: string;
    favoriteWebsite?: string;
    isSingle?: boolean | null;
    relationsCount?: number;
    discoveriesCount?: number;
    classifiedAdsCount?: number;
    groupsCount?: number;
    villageNewsCount?: number;
    videosCount?: number;
    healthPoints?: number | null;
    manaPoints?: number | null;
    websiteLinks?: BioLink[];
    photos?: string[];
    posts?: FeedPage<Post>;
    postsCount?: number;
    isPublicProfile?: boolean;
    personalityType?: PersonalityType | null;
    age?: number | null;
    height?: string | null;
    avoidTopics?: string[];
    avoidTopicsOther?: string | null;
    relationshipGoal?: RelationshipGoal | null;
    meetingPreference?: MeetingPreference | null;
    employmentStatus?: string[];
    languages?: string[];
    pets?: Pet[];
    favoriteVideoGame?: string;
    favoriteArtist?: string;
    favoriteCanadaPlace?: string;
    dailyRhythm?: string[];
    relationshipRadius?: string | null;
    photoAlbums?: PhotoAlbum[];
    badge?: { key: string; score: number };
};

type BioProps = {
    user?: BioUser;
};

/**
 * Page Bio — profil personnel d'un utilisateur du réseau social.
 *
 * Intégration Laravel + Inertia :
 *   1. Place ce fichier dans resources/js/pages/Bio.tsx
 *   2. Route (routes/web.php) :
 *        Route::get('/bio/{user:username}', function (User $user) {
 *            return Inertia::render('Bio', [
 *                'user' => [
 *                    'id' => $user->id,
 *                    'name' => $user->name,
 *                    'username' => $user->username,
 *                    'avatarUrl' => $user->avatar ? asset('storage/' . $user->avatar) : null,
 *                    'bio' => $user->bio,
 *                    'city' => $user->city,
 *                    'favoriteMeal' => $user->favorite_meal,
 *                    'favoriteRestaurant' => $user->favorite_restaurant,
 *                    'favoriteMusicGenre' => $user->favorite_music_genre,
 *                    'favoriteMovie' => $user->favorite_movie,
 *                    'favoriteActivity' => $user->favorite_activity,
 *                    'favoriteWebsite' => $user->favorite_website,
 *                    'isSingle' => $user->is_single,
 *                    'websiteLinks' => $user->website_links ?? [],
 *                ],
 *            ]);
 *        })->name('bio.show');
 *
 * En attendant le branchement au back, le composant fonctionne avec des
 * données de démonstration (voir `demoUser` tout en bas).
 */

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Inter:wght@400;500;600&display=swap');`;

export default function Bio({ user = demoUser }: BioProps) {
    const page = usePage().props as {
        auth?: { user?: { id?: number; username?: string } };
    };
    const isOwnProfile = page.auth?.user?.username === user.username;
    const currentUserId = page.auth?.user?.id;
    const { t } = useTranslation('bio');
    const { t: tCommon } = useTranslation('common');

    const {
        name,
        username,
        avatarUrl,
        coverPhotoUrl,
        bio,
        city,
        favoriteMeal,
        favoriteRestaurant,
        favoriteMusicGenre,
        favoriteMovie,
        favoriteActivity,
        favoriteWebsite,
        isSingle,
        relationsCount,
        discoveriesCount,
        classifiedAdsCount,
        groupsCount,
        villageNewsCount,
        videosCount,
        healthPoints,
        manaPoints,
        websiteLinks = [],
        photos = [],
        posts = { data: [], nextOffset: 0, hasMore: false },
        postsCount = 0,
        isPublicProfile = false,
        personalityType,
        age,
        height,
        avoidTopics = [],
        avoidTopicsOther,
        relationshipGoal,
        meetingPreference,
        employmentStatus = [],
        languages = [],
        pets = [],
        favoriteVideoGame,
        favoriteArtist,
        favoriteCanadaPlace,
        dailyRhythm = [],
        relationshipRadius,
        photoAlbums = [],
        badge,
    } = user;

    const {
        items: postItems,
        hasMore: postsHaveMore,
        isLoading: postsLoading,
        failed: postsLoadFailed,
        loadMore: loadMorePosts,
    } = useInfiniteFeed<Post>(`/bio/${username}`, posts, 5);

    const photoInputRef = useRef<HTMLInputElement>(null);
    const coverInputRef = useRef<HTMLInputElement>(null);
    const postImageInputRef = useRef<HTMLInputElement>(null);
    const MAX_PHOTOS = 5;
    const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
    const [postImagePreview, setPostImagePreview] = useState<string | null>(
        null,
    );
    const [postImageFileName, setPostImageFileName] = useState<string | null>(
        null,
    );

    const showPrevPhoto = () => {
        setLightboxIndex((i) =>
            i === null ? null : (i - 1 + photos.length) % photos.length,
        );
    };

    const showNextPhoto = () => {
        setLightboxIndex((i) => (i === null ? null : (i + 1) % photos.length));
    };

    const addPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        router.post(
            '/bio/photos',
            { photo: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => {
                    if (photoInputRef.current) {
                        photoInputRef.current.value = '';
                    }
                },
            },
        );
    };

    const removePhoto = (index: number) => {
        router.delete(`/bio/photos/${index}`, { preserveScroll: true });
    };

    const onCoverPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        router.post(
            '/bio/cover-photo',
            { cover_photo: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => {
                    if (coverInputRef.current) {
                        coverInputRef.current.value = '';
                    }
                },
            },
        );
    };

    const startConversation = () => {
        router.post('/conversations', { user_id: user.id });
    };

    const facts = [
        {
            icon: Brain,
            label: t('facts.personality'),
            value: personalityType
                ? t(`personalityLabels.${personalityType}`)
                : undefined,
        },
        {
            icon: UtensilsCrossed,
            label: t('facts.favoriteMeal'),
            value: favoriteMeal,
        },
        {
            icon: UtensilsCrossed,
            label: t('facts.favoriteRestaurant'),
            value: favoriteRestaurant,
        },
        {
            icon: Music,
            label: t('facts.favoriteMusicGenre'),
            value: favoriteMusicGenre,
        },
        {
            icon: Clapperboard,
            label: t('facts.favoriteMovie'),
            value: favoriteMovie,
        },
        {
            icon: Compass,
            label: t('facts.favoriteActivity'),
            value: favoriteActivity,
        },
        {
            icon: Globe,
            label: t('facts.favoriteWebsite'),
            value: favoriteWebsite,
        },
        {
            icon: Gamepad2,
            label: t('facts.favoriteVideoGame'),
            value: favoriteVideoGame,
        },
        {
            icon: Mic2,
            label: t('facts.favoriteArtist'),
            value: favoriteArtist,
        },
        {
            icon: Landmark,
            label: t('facts.favoriteQuebecPlace'),
            value: favoriteCanadaPlace,
        },
        {
            icon: HeartHandshake,
            label: t('facts.relationshipGoal'),
            value: relationshipGoal
                ? t(`relationshipGoalLabels.${relationshipGoal}`)
                : undefined,
        },
        {
            icon: Video,
            label: t('facts.meetingPreference'),
            value: meetingPreference
                ? t(`meetingPreferenceLabels.${meetingPreference}`)
                : undefined,
        },
        {
            icon: Radar,
            label: t('facts.relationshipRadius'),
            value: relationshipRadius
                ? t(`relationshipRadiusLabels.${relationshipRadius}`)
                : undefined,
        },
    ].filter((fact) => Boolean(fact.value));

    const seoDescription =
        bio?.trim() ||
        (city
            ? t('seo.descriptionWithCity', { name, city })
            : t('seo.description', { name }));

    return (
        <>
            <SeoHead
                title={`${name}${username ? ` (@${username})` : ''}`}
                description={seoDescription}
                image={avatarUrl ?? undefined}
                type="profile"
                noindex={!isPublicProfile}
            >
                {isPublicProfile && (
                    <script type="application/ld+json">
                        {JSON.stringify({
                            '@context': 'https://schema.org',
                            '@type': 'ProfilePage',
                            mainEntity: {
                                '@type': 'Person',
                                name,
                                alternateName: username ?? undefined,
                                description: seoDescription,
                                image: avatarUrl ?? undefined,
                                address: city
                                    ? {
                                          '@type': 'PostalAddress',
                                          addressLocality: city,
                                      }
                                    : undefined,
                            },
                        })}
                    </script>
                )}
            </SeoHead>

            <div
                style={{ fontFamily: "'Inter', sans-serif" }}
                className="min-h-screen w-full px-4 py-12 sm:py-20"
            >
                <style>{FONT_IMPORT}</style>

                <div className="mx-auto max-w-3xl">
                    <div
                        className="overflow-hidden rounded-2xl border"
                        style={{
                            background: '#FFFFFF',
                            borderColor: '#DEDAD0',
                        }}
                    >
                        {/* Photo de couverture */}
                        <div
                            className="relative h-40 w-full sm:h-56"
                            style={{
                                backgroundColor: '#EFEDE7',
                                backgroundImage: coverPhotoUrl
                                    ? `url(${coverPhotoUrl})`
                                    : undefined,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                            }}
                        >
                            {isOwnProfile && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            coverInputRef.current?.click()
                                        }
                                        className="absolute right-4 bottom-4 flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
                                        style={{
                                            background: 'rgba(0,0,0,0.55)',
                                        }}
                                    >
                                        <Camera size={14} />
                                        {t('identity.editCover')}
                                    </button>
                                    <input
                                        ref={coverInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={onCoverPhotoChange}
                                        className="hidden"
                                    />
                                </>
                            )}
                        </div>

                        {/* Bandeau d'identité */}
                        <div
                            className="relative flex flex-col gap-6 border-b p-8 sm:flex-row sm:items-center sm:p-10"
                            style={{ borderColor: '#EDEAE2' }}
                        >
                            <img
                                src={avatarUrl}
                                alt={name}
                                className="-mt-16 h-24 w-24 flex-shrink-0 rounded-full object-cover ring-4 sm:-mt-20 sm:h-28 sm:w-28"
                                style={{
                                    ['--tw-ring-color' as string]: '#FFFFFF',
                                }}
                            />
                            <div>
                                <h1
                                    style={{
                                        fontFamily: "'Fraunces', serif",
                                        color: '#1F2620',
                                    }}
                                    className="text-3xl leading-tight font-semibold sm:text-4xl"
                                >
                                    {name}
                                </h1>
                                <p
                                    className="mt-1 text-sm"
                                    style={{ color: '#6B6558' }}
                                >
                                    @{username}
                                </p>
                                {badge && (
                                    <div className="mt-1.5">
                                        <MemberBadge badgeKey={badge.key} />
                                    </div>
                                )}
                                {(typeof healthPoints === 'number' ||
                                    typeof manaPoints === 'number') && (
                                    <div className="mt-2 flex flex-col gap-1.5 sm:max-w-[220px]">
                                        {typeof healthPoints === 'number' && (
                                            <div
                                                className="flex items-center gap-1.5 text-xs"
                                                title={t('stats.healthPoints')}
                                            >
                                                <FlaskConical
                                                    size={13}
                                                    className="shrink-0 text-red-600"
                                                />
                                                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-red-100">
                                                    <span
                                                        className="block h-full rounded-full bg-red-600 transition-all"
                                                        style={{
                                                            width: `${healthPoints}%`,
                                                        }}
                                                    />
                                                </span>
                                                <span
                                                    className="font-medium"
                                                    style={{
                                                        color: '#B91C1C',
                                                    }}
                                                >
                                                    {healthPoints}%
                                                </span>
                                            </div>
                                        )}
                                        {typeof manaPoints === 'number' && (
                                            <div
                                                className="flex items-center gap-1.5 text-xs"
                                                title={t('stats.manaPoints')}
                                            >
                                                <FlaskConical
                                                    size={13}
                                                    className="shrink-0 text-blue-600"
                                                />
                                                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-blue-100">
                                                    <span
                                                        className="block h-full rounded-full bg-blue-600 transition-all"
                                                        style={{
                                                            width: `${manaPoints}%`,
                                                        }}
                                                    />
                                                </span>
                                                <span
                                                    className="font-medium"
                                                    style={{
                                                        color: '#1D4ED8',
                                                    }}
                                                >
                                                    {manaPoints}%
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}
                                <div
                                    className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm"
                                    style={{ color: '#4B4638' }}
                                >
                                    {city && (
                                        <span className="flex items-center gap-1.5">
                                            <MapPin size={15} />
                                            {city}
                                        </span>
                                    )}
                                    {typeof isSingle === 'boolean' && (
                                        <span
                                            className="flex items-center gap-1.5"
                                            style={
                                                isSingle
                                                    ? { color: '#DC2626' }
                                                    : undefined
                                            }
                                        >
                                            <Heart size={15} />
                                            {isSingle
                                                ? t('identity.single')
                                                : t('identity.inRelationship')}
                                        </span>
                                    )}
                                    {typeof age === 'number' && (
                                        <span className="flex items-center gap-1.5">
                                            <Cake size={15} />
                                            {t('identity.age', { count: age })}
                                        </span>
                                    )}
                                    {height && (
                                        <span className="flex items-center gap-1.5">
                                            <Ruler size={15} />
                                            {height}
                                        </span>
                                    )}
                                </div>

                                {typeof relationsCount === 'number' && (
                                    <p
                                        className="mt-1.5 flex items-center gap-1.5 text-sm font-medium"
                                        style={{ color: '#1E3A8A' }}
                                    >
                                        <span aria-hidden="true">🤝</span>
                                        {t('stats.relations', {
                                            count: relationsCount,
                                        })}
                                    </p>
                                )}

                                {typeof discoveriesCount === 'number' && (
                                    <p
                                        className="mt-1.5 flex items-center gap-1.5 text-sm font-medium"
                                        style={{ color: '#6D28D9' }}
                                    >
                                        <Compass size={15} />
                                        {t('stats.discoveries', {
                                            count: discoveriesCount,
                                        })}
                                    </p>
                                )}

                                {typeof classifiedAdsCount === 'number' && (
                                    <p
                                        className="mt-1.5 flex items-center gap-1.5 text-sm font-medium"
                                        style={{ color: '#B45309' }}
                                    >
                                        <Tag size={15} />
                                        {t('stats.classifiedAds', {
                                            count: classifiedAdsCount,
                                        })}
                                    </p>
                                )}

                                {typeof groupsCount === 'number' && (
                                    <p
                                        className="mt-1.5 flex items-center gap-1.5 text-sm font-medium"
                                        style={{ color: '#047857' }}
                                    >
                                        <Building2 size={15} />
                                        {t('stats.groups', {
                                            count: groupsCount,
                                        })}
                                    </p>
                                )}

                                {typeof villageNewsCount === 'number' && (
                                    <p
                                        className="mt-1.5 flex items-center gap-1.5 text-sm font-medium"
                                        style={{ color: '#92400E' }}
                                    >
                                        <Home size={15} />
                                        {t('stats.villageNews', {
                                            count: villageNewsCount,
                                        })}
                                    </p>
                                )}

                                {typeof videosCount === 'number' && (
                                    <p
                                        className="mt-1.5 flex items-center gap-1.5 text-sm font-medium"
                                        style={{ color: '#BE185D' }}
                                    >
                                        <Video size={15} />
                                        {t('stats.videos', {
                                            count: videosCount,
                                        })}
                                    </p>
                                )}

                                <p
                                    className="mt-1.5 flex items-center gap-1.5 text-sm font-medium"
                                    style={{ color: '#1E40AF' }}
                                >
                                    <Rss size={15} />
                                    {t('stats.posts', { count: postsCount })}
                                </p>
                            </div>

                            {isOwnProfile ? (
                                <Link
                                    href="/bio/edit"
                                    className="ml-auto flex flex-shrink-0 items-center gap-2 self-start rounded-lg border px-4 py-2 text-sm transition-colors hover:border-[#2F5D50] hover:text-[#2F5D50]"
                                    style={{
                                        borderColor: '#DEDAD0',
                                        color: '#33302A',
                                    }}
                                >
                                    <Pencil size={15} />
                                    {t('identity.editProfile')}
                                </Link>
                            ) : (
                                <button
                                    onClick={startConversation}
                                    className="ml-auto flex flex-shrink-0 items-center gap-2 self-start rounded-lg px-4 py-2 text-sm text-white transition-opacity hover:opacity-90"
                                    style={{ background: '#2F5D50' }}
                                >
                                    <MessageCircle size={15} />
                                    {t('identity.writeMessage')}
                                </button>
                            )}
                        </div>

                        {/* Corps : bio + faits marquants + liens */}
                        <div className="space-y-8 p-8 sm:p-10">
                            {bio && (
                                <p
                                    className="max-w-[65ch] text-[15px] leading-relaxed"
                                    style={{ color: '#33302A' }}
                                >
                                    {bio}
                                </p>
                            )}

                            {facts.length > 0 && (
                                <div
                                    className="grid grid-cols-1 gap-4 border-t pt-6 sm:grid-cols-2"
                                    style={{ borderColor: '#EDEAE2' }}
                                >
                                    {facts.map(
                                        ({ icon: Icon, label, value }) => (
                                            <div
                                                key={label}
                                                className="flex items-start gap-3"
                                            >
                                                <span
                                                    className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full"
                                                    style={{
                                                        background: '#F3F1EA',
                                                        color: '#2F5D50',
                                                    }}
                                                >
                                                    <Icon size={16} />
                                                </span>
                                                <div>
                                                    <p
                                                        className="text-xs"
                                                        style={{
                                                            color: '#8A8474',
                                                        }}
                                                    >
                                                        {label}
                                                    </p>
                                                    <p
                                                        className="text-sm"
                                                        style={{
                                                            color: '#1F2620',
                                                        }}
                                                    >
                                                        {value}
                                                    </p>
                                                </div>
                                            </div>
                                        ),
                                    )}
                                </div>
                            )}

                            {avoidTopics.length > 0 && (
                                <div
                                    className="border-t pt-6"
                                    style={{ borderColor: '#EDEAE2' }}
                                >
                                    <p
                                        className="mb-2 text-xs"
                                        style={{ color: '#8A8474' }}
                                    >
                                        {t('sections.avoidTopics')}
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {avoidTopics.map((topic) => (
                                            <span
                                                key={topic}
                                                className="rounded-full px-3 py-1 text-xs"
                                                style={{
                                                    background: '#F3F1EA',
                                                    color: '#4B4638',
                                                }}
                                            >
                                                {topic === 'other' &&
                                                avoidTopicsOther
                                                    ? avoidTopicsOther
                                                    : t(
                                                          `avoidTopicLabels.${topic}`,
                                                          {
                                                              defaultValue:
                                                                  topic,
                                                          },
                                                      )}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {employmentStatus.length > 0 && (
                                <div
                                    className="border-t pt-6"
                                    style={{ borderColor: '#EDEAE2' }}
                                >
                                    <p
                                        className="mb-2 text-xs"
                                        style={{ color: '#8A8474' }}
                                    >
                                        {t('sections.employmentStatus')}
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {employmentStatus.map((status) => (
                                            <span
                                                key={status}
                                                className="rounded-full px-3 py-1 text-xs"
                                                style={{
                                                    background: '#F3F1EA',
                                                    color: '#4B4638',
                                                }}
                                            >
                                                {t(
                                                    `employmentStatusLabels.${status}`,
                                                    { defaultValue: status },
                                                )}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {dailyRhythm.length > 0 && (
                                <div
                                    className="border-t pt-6"
                                    style={{ borderColor: '#EDEAE2' }}
                                >
                                    <p
                                        className="mb-2 flex items-center gap-1.5 text-xs"
                                        style={{ color: '#8A8474' }}
                                    >
                                        <Clock size={13} />
                                        {t('sections.dailyRhythm')}
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {dailyRhythm.map((rhythm) => (
                                            <span
                                                key={rhythm}
                                                className="rounded-full px-3 py-1 text-xs"
                                                style={{
                                                    background: '#F3F1EA',
                                                    color: '#4B4638',
                                                }}
                                            >
                                                {t(
                                                    `dailyRhythmLabels.${rhythm}`,
                                                    {
                                                        defaultValue: rhythm,
                                                    },
                                                )}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {languages.length > 0 && (
                                <div
                                    className="border-t pt-6"
                                    style={{ borderColor: '#EDEAE2' }}
                                >
                                    <p
                                        className="mb-2 flex items-center gap-1.5 text-xs"
                                        style={{ color: '#8A8474' }}
                                    >
                                        <LanguagesIcon size={13} />
                                        {t('sections.languages')}
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {languages.map((lang) => (
                                            <span
                                                key={lang}
                                                className="rounded-full px-3 py-1 text-xs"
                                                style={{
                                                    background: '#F3F1EA',
                                                    color: '#4B4638',
                                                }}
                                            >
                                                {tCommon(
                                                    `languageNames.${lang}`,
                                                    {
                                                        defaultValue: lang,
                                                    },
                                                )}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {pets.length > 0 && (
                                <div
                                    className="border-t pt-6"
                                    style={{ borderColor: '#EDEAE2' }}
                                >
                                    <p
                                        className="mb-2 flex items-center gap-1.5 text-xs"
                                        style={{ color: '#8A8474' }}
                                    >
                                        <PawPrint size={13} />
                                        {t('sections.pets')}
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {pets.map((pet, index) => (
                                            <span
                                                key={index}
                                                className="rounded-full px-3 py-1 text-xs"
                                                style={{
                                                    background: '#F3F1EA',
                                                    color: '#4B4638',
                                                }}
                                            >
                                                {pet.name}
                                                {pet.species
                                                    ? ` (${pet.species})`
                                                    : ''}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {photoAlbums.length > 0 && (
                                <div
                                    className="border-t pt-6"
                                    style={{ borderColor: '#EDEAE2' }}
                                >
                                    <div
                                        className="mb-3 flex items-center gap-2 text-sm font-medium"
                                        style={{ color: '#1F2620' }}
                                    >
                                        <Images size={16} />
                                        {t('sections.photoAlbums')}
                                    </div>
                                    <div className="space-y-2">
                                        {photoAlbums.map((album, index) => (
                                            <a
                                                key={index}
                                                href={album.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-1.5 text-sm underline"
                                                style={{ color: '#2F5D50' }}
                                            >
                                                <Link2 size={13} />
                                                {album.title}
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {websiteLinks.length > 0 && (
                                <div
                                    className="border-t pt-6"
                                    style={{ borderColor: '#EDEAE2' }}
                                >
                                    <div
                                        className="mb-4 flex items-center gap-2 text-sm font-medium"
                                        style={{ color: '#1F2620' }}
                                    >
                                        <Briefcase
                                            size={16}
                                            style={{ color: '#2F5D50' }}
                                        />
                                        {t('sections.portfolio')}
                                    </div>
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        {websiteLinks.map((link) => (
                                            <a
                                                key={link.url}
                                                href={link.url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="group rounded-xl border p-4 transition-colors hover:border-[#2F5D50]"
                                                style={{
                                                    borderColor: '#DEDAD0',
                                                }}
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <p
                                                        className="text-sm font-medium"
                                                        style={{
                                                            color: '#1F2620',
                                                        }}
                                                    >
                                                        {link.title}
                                                    </p>
                                                    <Link2
                                                        size={14}
                                                        className="flex-shrink-0 opacity-60 transition-opacity group-hover:opacity-100"
                                                        style={{
                                                            color: '#2F5D50',
                                                        }}
                                                    />
                                                </div>
                                                {link.description && (
                                                    <p
                                                        className="mt-1 text-xs leading-relaxed"
                                                        style={{
                                                            color: '#6B6558',
                                                        }}
                                                    >
                                                        {link.description}
                                                    </p>
                                                )}
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <p
                        className="mt-6 flex items-center justify-center gap-1.5 text-xs"
                        style={{ color: '#9A9382' }}
                    >
                        <Sparkles size={13} />
                        {t('memberSince', { year: user.joinedYear ?? '2026' })}
                    </p>

                    {(photos.length > 0 || isOwnProfile) && (
                        <div className="mt-10">
                            <h2
                                style={{
                                    fontFamily: "'Fraunces', serif",
                                    color: '#1F2620',
                                }}
                                className="mb-4 text-2xl font-semibold"
                            >
                                {t('sections.photos')}
                            </h2>
                            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                                {photos.map((url, index) => (
                                    <div
                                        key={url}
                                        className="group relative aspect-square overflow-hidden rounded-xl"
                                        style={{ background: '#F3F1EA' }}
                                    >
                                        <button
                                            onClick={() =>
                                                setLightboxIndex(index)
                                            }
                                            className="h-full w-full cursor-zoom-in"
                                            aria-label={t('photos.enlargeAlt')}
                                        >
                                            <img
                                                src={url}
                                                alt=""
                                                className="h-full w-full object-cover transition-transform group-hover:scale-105"
                                            />
                                        </button>
                                        {isOwnProfile && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    removePhoto(index);
                                                }}
                                                className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full text-white opacity-0 transition-opacity group-hover:opacity-100"
                                                style={{
                                                    background:
                                                        'rgba(0,0,0,0.55)',
                                                }}
                                                aria-label={t(
                                                    'photos.removeAlt',
                                                )}
                                            >
                                                <X size={13} />
                                            </button>
                                        )}
                                    </div>
                                ))}

                                {isOwnProfile && photos.length < MAX_PHOTOS && (
                                    <button
                                        onClick={() =>
                                            photoInputRef.current?.click()
                                        }
                                        className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed text-xs transition-colors hover:border-[#2F5D50] hover:text-[#2F5D50]"
                                        style={{
                                            borderColor: '#DEDAD0',
                                            color: '#9A9382',
                                        }}
                                    >
                                        <Camera size={18} />
                                        {t('photos.add')}
                                    </button>
                                )}
                            </div>
                            {isOwnProfile && (
                                <>
                                    <p
                                        className="mt-2 text-xs"
                                        style={{ color: '#9A9382' }}
                                    >
                                        {t('photos.countLabel', {
                                            current: photos.length,
                                            max: MAX_PHOTOS,
                                        })}
                                    </p>
                                    <input
                                        ref={photoInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={addPhoto}
                                        className="hidden"
                                    />
                                </>
                            )}
                        </div>
                    )}

                    {isOwnProfile && (
                        <div className="mt-10">
                            <h2
                                style={{
                                    fontFamily: "'Fraunces', serif",
                                    color: '#1F2620',
                                }}
                                className="mb-4 text-2xl font-semibold"
                            >
                                {t('sections.whatsNew')}
                            </h2>
                            <div
                                className="rounded-2xl border p-6"
                                style={{
                                    background: '#FFFFFF',
                                    borderColor: '#DEDAD0',
                                }}
                            >
                                <Form
                                    {...PostController.store.form()}
                                    options={{ preserveScroll: true }}
                                    resetOnSuccess
                                    encType="multipart/form-data"
                                    className="space-y-3"
                                    onSuccess={() => {
                                        setPostImagePreview(null);
                                        setPostImageFileName(null);
                                    }}
                                >
                                    {({ processing, errors }) => (
                                        <>
                                            <Textarea
                                                name="content"
                                                placeholder={t(
                                                    'postForm.placeholder',
                                                )}
                                                rows={3}
                                                className="w-full"
                                            />
                                            <InputError
                                                message={errors.content}
                                            />

                                            {postImagePreview && (
                                                <img
                                                    src={postImagePreview}
                                                    alt={t(
                                                        'postForm.imagePreviewAlt',
                                                    )}
                                                    className="max-h-96 w-full rounded-lg bg-[#F3F1EA] object-contain"
                                                />
                                            )}

                                            <div className="flex items-center gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        postImageInputRef.current?.click()
                                                    }
                                                    className="shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors hover:border-[#2F5D50] hover:text-[#2F5D50]"
                                                    style={{
                                                        borderColor: '#DEDAD0',
                                                        color: '#4B4638',
                                                    }}
                                                >
                                                    {t('postForm.chooseImage')}
                                                </button>
                                                {postImageFileName && (
                                                    <span
                                                        className="min-w-0 truncate text-sm"
                                                        style={{
                                                            color: '#9A9382',
                                                        }}
                                                        title={
                                                            postImageFileName
                                                        }
                                                    >
                                                        {postImageFileName}
                                                    </span>
                                                )}
                                            </div>
                                            <input
                                                ref={postImageInputRef}
                                                type="file"
                                                name="image"
                                                accept="image/*"
                                                onChange={(e) => {
                                                    const file =
                                                        e.target.files?.[0];
                                                    if (file) {
                                                        setPostImagePreview(
                                                            URL.createObjectURL(
                                                                file,
                                                            ),
                                                        );
                                                        setPostImageFileName(
                                                            file.name,
                                                        );
                                                    } else {
                                                        setPostImagePreview(
                                                            null,
                                                        );
                                                        setPostImageFileName(
                                                            null,
                                                        );
                                                    }
                                                }}
                                                className="hidden"
                                            />
                                            <InputError
                                                message={errors.image}
                                            />

                                            <div className="flex justify-end">
                                                <Button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="rounded-full"
                                                    style={{
                                                        background: '#2F5D50',
                                                    }}
                                                >
                                                    {t('postForm.publish')}
                                                </Button>
                                            </div>
                                        </>
                                    )}
                                </Form>
                            </div>
                        </div>
                    )}

                    {postItems.length > 0 && (
                        <div className="mt-10">
                            <h2
                                style={{
                                    fontFamily: "'Fraunces', serif",
                                    color: '#1F2620',
                                }}
                                className="mb-4 text-2xl font-semibold"
                            >
                                {t('sections.publications')}
                            </h2>
                            <div className="space-y-4">
                                {postItems.map((post) => (
                                    <PostItem
                                        key={post.id}
                                        post={post}
                                        isOwner={post.user.id === currentUserId}
                                    />
                                ))}
                            </div>

                            <InfiniteScrollSentinel
                                hasMore={postsHaveMore}
                                isLoading={postsLoading}
                                failed={postsLoadFailed}
                                onLoadMore={loadMorePosts}
                                loadingLabel={tCommon(
                                    'infiniteScroll.loadingMore',
                                )}
                                endLabel={tCommon('infiniteScroll.endOfFeed')}
                                retryLabel={tCommon(
                                    'infiniteScroll.loadMoreFailed',
                                )}
                            />
                        </div>
                    )}
                </div>

                {lightboxIndex !== null && photos[lightboxIndex] && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center p-4"
                        style={{ background: 'rgba(20, 20, 20, 0.9)' }}
                        onClick={() => setLightboxIndex(null)}
                    >
                        <button
                            onClick={() => setLightboxIndex(null)}
                            className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full text-white transition-opacity hover:opacity-80"
                            style={{ background: 'rgba(255,255,255,0.15)' }}
                            aria-label={tCommon('actions.close')}
                        >
                            <X size={18} />
                        </button>

                        {photos.length > 1 && (
                            <>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        showPrevPhoto();
                                    }}
                                    className="absolute left-3 flex h-10 w-10 items-center justify-center rounded-full text-white transition-opacity hover:opacity-80 sm:left-6"
                                    style={{
                                        background: 'rgba(255,255,255,0.15)',
                                    }}
                                    aria-label={t('lightbox.previous')}
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        showNextPhoto();
                                    }}
                                    className="absolute right-3 flex h-10 w-10 items-center justify-center rounded-full text-white transition-opacity hover:opacity-80 sm:right-6"
                                    style={{
                                        background: 'rgba(255,255,255,0.15)',
                                    }}
                                    aria-label={t('lightbox.next')}
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </>
                        )}

                        <img
                            src={photos[lightboxIndex]}
                            alt=""
                            onClick={(e) => e.stopPropagation()}
                            className="max-h-[85vh] max-w-full rounded-lg object-contain"
                        />

                        {photos.length > 1 && (
                            <p className="absolute bottom-5 text-xs text-white/70">
                                {t('lightbox.counter', {
                                    current: lightboxIndex + 1,
                                    total: photos.length,
                                })}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}

Bio.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('bio:title'),
            href: '/bio',
        },
    ],
});
// Données de démonstration — à remplacer par ce que renvoie ton contrôleur Laravel
const demoUser: BioUser = {
    id: 0,
    name: 'Léa Fortin',
    username: 'leafortin',
    avatarUrl: 'https://i.pravatar.cc/150?img=47',
    bio: 'Je dessine des produits numériques depuis huit ans, en essayant toujours de garder les choses simples pour la personne qui les utilise.',
    city: 'Montréal, QC',
    favoriteMeal: 'Poutine',
    favoriteRestaurant: 'La Banquise',
    favoriteMusicGenre: 'Jazz',
    favoriteMovie: 'Blade Runner 2049',
    favoriteActivity: 'Escalade',
    favoriteWebsite: 'Are.na',
    isSingle: true,
    relationsCount: 12,
    discoveriesCount: 4,
    classifiedAdsCount: 2,
    groupsCount: 1,
    villageNewsCount: 3,
    videosCount: 5,
    healthPoints: 80,
    manaPoints: 65,
    personalityType: 'ambivert',
    age: 32,
    height: `5'10"`,
    avoidTopics: ['politics', 'money'],
    relationshipGoal: 'new_relationships',
    meetingPreference: 'both',
    employmentStatus: ['employed', 'entrepreneur'],
    photos: [],
    websiteLinks: [
        {
            title: 'Portfolio personnel',
            url: 'https://example.com',
            description: 'Mes projets de design UI/UX.',
        },
        {
            title: 'Instagram',
            url: 'https://instagram.com',
            description: 'Photos de mes voyages en escalade.',
        },
    ],
    joinedYear: 2023,
};
