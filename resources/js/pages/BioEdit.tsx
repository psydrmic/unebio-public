import { Link, useForm } from '@inertiajs/react';
import { Camera, Plus, Trash2 } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type { FormEventHandler } from 'react';
import { useTranslation } from 'react-i18next';
import { CANADA_CITIES } from '@/lib/canada-cities';

type WebsiteLink = {
    title: string;
    url: string;
    description: string;
};

type Pet = {
    species: string;
    name: string;
};

type PhotoAlbum = {
    title: string;
    url: string;
};

type BioEditForm = {
    city: string;
    favorite_meal: string;
    favorite_restaurant: string;
    favorite_music_genre: string;
    favorite_movie: string;
    favorite_activity: string;
    favorite_website: string;
    is_single: boolean;
    bio: string;
    website_links: WebsiteLink[];
    avatar: File | null;
    personality_type: '' | 'introvert' | 'extrovert' | 'ambivert';
    birth_date: string;
    height_feet: string;
    height_inches: string;
    avoid_topics: string[];
    avoid_topics_other: string;
    relationship_goal: '' | 'new_relationships' | 'not_looking';
    meeting_preference: '' | 'in_person' | 'virtual' | 'both';
    employment_status: string[];
    languages: string[];
    pets: Pet[];
    favorite_video_game: string;
    favorite_artist: string;
    favorite_canada_place: string;
    daily_rhythm: string[];
    relationship_radius: '' | '1km' | '2-4km' | '5-7km' | '7-10km' | '10km+';
    photo_albums: PhotoAlbum[];
};

type BioEditProps = {
    user: Omit<
        BioEditForm,
        | 'website_links'
        | 'avatar'
        | 'birth_date'
        | 'height_feet'
        | 'height_inches'
        | 'avoid_topics'
        | 'employment_status'
        | 'languages'
        | 'pets'
        | 'photo_albums'
        | 'daily_rhythm'
    > & {
        username: string;
        website_links?: WebsiteLink[];
        avoid_topics?: string[];
        employment_status?: string[];
        languages?: string[];
        daily_rhythm?: string[];
        pets?: Pet[];
        photo_albums?: PhotoAlbum[];
        avatarUrl?: string | null;
        birthDate?: string | null;
        heightFeet?: number | null;
        heightInches?: number | null;
    };
};

const LANGUAGES: string[] = [
    'Français',
    'Anglais',
    'Espagnol',
    'Mandarin',
    'Arabe',
    'Portugais',
    'Italien',
    'Allemand',
    'Russe',
    'Vietnamien',
    'Créole haïtien',
    'Tagalog',
    'Pendjabi',
    'Ourdou',
    'Hindi',
    'Bengali',
    'Japonais',
    'Coréen',
    'Polonais',
    'Roumain',
    'Grec',
    'Turc',
    'Persan (Farsi)',
    'Néerlandais',
    'Ukrainien',
];

const DAILY_RHYTHMS = ['morning', 'evening', 'night'] as const;

const RELATIONSHIP_RADIUS_OPTIONS = [
    '1km',
    '2-4km',
    '5-7km',
    '7-10km',
    '10km+',
] as const;

const MAX_PETS = 20;
const MAX_PHOTO_ALBUMS = 15;

const AVOID_TOPICS = [
    'climate',
    'politics',
    'religion',
    'sex',
    'money',
    'family',
    'other',
] as const;

const EMPLOYMENT_STATUSES = [
    'unemployed',
    'job_seeker',
    'disability',
    'employed',
    'retired',
    'student',
    'entrepreneur',
    'self_employed',
] as const;

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Inter:wght@400;500;600&display=swap');`;
const MAX_LINKS = 30;

const fieldStyle = {
    borderColor: '#DEDAD0',
    color: '#1F2620',
};

export default function BioEdit({ user }: BioEditProps) {
    const { t } = useTranslation('bioEdit');
    const { t: tCommon } = useTranslation('common');
    const { data, setData, transform, post, processing, errors } =
        useForm<BioEditForm>({
            city: user.city ?? '',
            favorite_meal: user.favorite_meal ?? '',
            favorite_restaurant: user.favorite_restaurant ?? '',
            favorite_music_genre: user.favorite_music_genre ?? '',
            favorite_movie: user.favorite_movie ?? '',
            favorite_activity: user.favorite_activity ?? '',
            favorite_website: user.favorite_website ?? '',
            is_single: user.is_single ?? false,
            bio: user.bio ?? '',
            website_links: user.website_links ?? [],
            avatar: null,
            personality_type: user.personality_type ?? '',
            birth_date: user.birthDate ?? '',
            height_feet:
                user.heightFeet !== null && user.heightFeet !== undefined
                    ? String(user.heightFeet)
                    : '',
            height_inches:
                user.heightInches !== null && user.heightInches !== undefined
                    ? String(user.heightInches)
                    : '',
            avoid_topics: user.avoid_topics ?? [],
            avoid_topics_other: user.avoid_topics_other ?? '',
            relationship_goal: user.relationship_goal ?? '',
            meeting_preference: user.meeting_preference ?? '',
            employment_status: user.employment_status ?? [],
            languages: user.languages ?? [],
            pets: user.pets ?? [],
            favorite_video_game: user.favorite_video_game ?? '',
            favorite_artist: user.favorite_artist ?? '',
            favorite_canada_place: user.favorite_canada_place ?? '',
            daily_rhythm: user.daily_rhythm ?? [],
            relationship_radius: user.relationship_radius ?? '',
            photo_albums: user.photo_albums ?? [],
        });

    const fileInputRef = useRef<HTMLInputElement>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(
        user.avatarUrl ?? null,
    );

    const [citySearch, setCitySearch] = useState(user.city ?? '');
    const [showCitySuggestions, setShowCitySuggestions] = useState(false);
    const cityBlurTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);

    const citySuggestions = useMemo(() => {
        const term = citySearch.trim().toLowerCase();
        if (!term) return [];

        return CANADA_CITIES.filter((city) =>
            city.toLowerCase().includes(term),
        ).slice(0, 8);
    }, [citySearch]);

    const selectCity = (city: string) => {
        setData('city', city);
        setCitySearch(city);
        setShowCitySuggestions(false);
    };

    const onAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        setData('avatar', file);
        if (file) {
            setAvatarPreview(URL.createObjectURL(file));
        }
    };

    const toggleAvoidTopic = (value: string) => {
        setData(
            'avoid_topics',
            data.avoid_topics.includes(value)
                ? data.avoid_topics.filter((t) => t !== value)
                : [...data.avoid_topics, value],
        );
    };

    const toggleEmploymentStatus = (value: string) => {
        setData(
            'employment_status',
            data.employment_status.includes(value)
                ? data.employment_status.filter((t) => t !== value)
                : [...data.employment_status, value],
        );
    };

    const toggleLanguage = (value: string) => {
        setData(
            'languages',
            data.languages.includes(value)
                ? data.languages.filter((l) => l !== value)
                : [...data.languages, value],
        );
    };

    const toggleDailyRhythm = (value: string) => {
        setData(
            'daily_rhythm',
            data.daily_rhythm.includes(value)
                ? data.daily_rhythm.filter((r) => r !== value)
                : [...data.daily_rhythm, value],
        );
    };

    const addPet = () => {
        if (data.pets.length >= MAX_PETS) return;
        setData('pets', [...data.pets, { species: '', name: '' }]);
    };

    const removePet = (index: number) => {
        setData(
            'pets',
            data.pets.filter((_, i) => i !== index),
        );
    };

    const updatePet = (index: number, field: keyof Pet, value: string) => {
        const next = [...data.pets];
        next[index] = { ...next[index], [field]: value };
        setData('pets', next);
    };

    const addPhotoAlbum = () => {
        if (data.photo_albums.length >= MAX_PHOTO_ALBUMS) return;
        setData('photo_albums', [...data.photo_albums, { title: '', url: '' }]);
    };

    const removePhotoAlbum = (index: number) => {
        setData(
            'photo_albums',
            data.photo_albums.filter((_, i) => i !== index),
        );
    };

    const updatePhotoAlbum = (
        index: number,
        field: keyof PhotoAlbum,
        value: string,
    ) => {
        const next = [...data.photo_albums];
        next[index] = { ...next[index], [field]: value };
        setData('photo_albums', next);
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        // Laravel ne supporte pas les fichiers en PUT natif : on poste en
        // "spoofant" la méthode via _method, comme recommandé par Inertia.
        transform((formData) => ({ ...formData, _method: 'put' }));
        post('/bio', { forceFormData: true });
    };

    const textField = (
        name: keyof Omit<BioEditForm, 'website_links'>,
        label: string,
    ) => (
        <div>
            <label
                className="mb-1.5 block text-sm"
                style={{ color: '#4B4638' }}
            >
                {label}
            </label>
            <input
                type="text"
                value={data[name] as string}
                onChange={(e) => setData(name, e.target.value as never)}
                className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-[#2F5D50]"
                style={fieldStyle}
            />
            {errors[name] && (
                <p className="mt-1 text-xs text-red-600">{errors[name]}</p>
            )}
        </div>
    );

    const addLink = () => {
        if (data.website_links.length >= MAX_LINKS) return;
        setData('website_links', [
            ...data.website_links,
            { title: '', url: '', description: '' },
        ]);
    };

    const removeLink = (index: number) => {
        setData(
            'website_links',
            data.website_links.filter((_, i) => i !== index),
        );
    };

    const updateLink = (
        index: number,
        field: keyof WebsiteLink,
        value: string,
    ) => {
        const next = [...data.website_links];
        next[index] = { ...next[index], [field]: value };
        setData('website_links', next);
    };

    return (
        <div
            style={{ fontFamily: "'Inter', sans-serif", background: '#EFEDE7' }}
            className="min-h-screen w-full px-4 py-12 sm:py-20"
        >
            <style>{FONT_IMPORT}</style>

            <div className="mx-auto max-w-2xl">
                <div
                    className="overflow-hidden rounded-2xl border p-8 sm:p-10"
                    style={{ background: '#FFFFFF', borderColor: '#DEDAD0' }}
                >
                    <h1
                        style={{
                            fontFamily: "'Fraunces', serif",
                            color: '#1F2620',
                        }}
                        className="text-2xl font-semibold sm:text-3xl"
                    >
                        {t('pageTitle')}
                    </h1>
                    <p className="mt-1 text-sm" style={{ color: '#6B6558' }}>
                        {t('pageSubtitle')}
                    </p>

                    <form onSubmit={submit} className="mt-8 space-y-5">
                        <div className="flex items-center gap-4 pb-1">
                            <div className="relative h-20 w-20 flex-shrink-0">
                                {avatarPreview ? (
                                    <img
                                        src={avatarPreview}
                                        alt={t('avatar.previewAlt')}
                                        className="h-20 w-20 rounded-full object-cover"
                                    />
                                ) : (
                                    <div
                                        className="h-20 w-20 rounded-full"
                                        style={{ background: '#F3F1EA' }}
                                    />
                                )}
                                <button
                                    type="button"
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    className="absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full text-white transition-opacity hover:opacity-90"
                                    style={{ background: '#2F5D50' }}
                                    aria-label={t('avatar.changeAlt')}
                                >
                                    <Camera size={14} />
                                </button>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={onAvatarChange}
                                    className="hidden"
                                />
                            </div>
                            <div>
                                <p
                                    className="text-sm"
                                    style={{ color: '#1F2620' }}
                                >
                                    {t('avatar.sectionLabel')}
                                </p>
                                <button
                                    type="button"
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    className="text-xs underline"
                                    style={{ color: '#2F5D50' }}
                                >
                                    {t('avatar.chooseImage')}
                                </button>
                                <p
                                    className="mt-0.5 text-xs"
                                    style={{ color: '#9A9382' }}
                                >
                                    {t('avatar.maxSize')}
                                </p>
                                {errors.avatar && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.avatar}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label
                                className="mb-1.5 block text-sm"
                                style={{ color: '#4B4638' }}
                            >
                                {t('bio.label')}
                            </label>
                            <p
                                className="mb-1.5 text-xs italic"
                                style={{ color: '#9A9382' }}
                            >
                                {t('bio.hint')}
                            </p>
                            <textarea
                                value={data.bio}
                                onChange={(e) => setData('bio', e.target.value)}
                                rows={3}
                                className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-[#2F5D50]"
                                style={fieldStyle}
                            />
                            {errors.bio && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.bio}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                className="mb-1.5 block text-sm"
                                style={{ color: '#4B4638' }}
                            >
                                {t('city.label')}
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    autoComplete="off"
                                    value={citySearch}
                                    onChange={(e) => {
                                        setCitySearch(e.target.value);
                                        setShowCitySuggestions(true);

                                        if (e.target.value !== data.city) {
                                            setData('city', '');
                                        }
                                    }}
                                    onFocus={() => setShowCitySuggestions(true)}
                                    onBlur={() => {
                                        cityBlurTimeout.current = setTimeout(
                                            () => setShowCitySuggestions(false),
                                            150,
                                        );
                                    }}
                                    placeholder={t('city.placeholder')}
                                    className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-[#2F5D50]"
                                    style={fieldStyle}
                                />

                                {showCitySuggestions &&
                                    citySuggestions.length > 0 && (
                                        <div
                                            className="absolute z-10 mt-1 w-full rounded-lg border bg-white shadow-sm"
                                            style={{ borderColor: '#DEDAD0' }}
                                        >
                                            {citySuggestions.map((city) => (
                                                <button
                                                    key={city}
                                                    type="button"
                                                    onMouseDown={(e) =>
                                                        e.preventDefault()
                                                    }
                                                    onClick={() => {
                                                        clearTimeout(
                                                            cityBlurTimeout.current,
                                                        );
                                                        selectCity(city);
                                                    }}
                                                    className="block w-full px-3.5 py-2 text-left text-sm transition-colors hover:bg-[#F3F1EA]"
                                                    style={{
                                                        color: '#1F2620',
                                                    }}
                                                >
                                                    {city}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                            </div>
                            {errors.city && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.city}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                className="mb-1.5 block text-sm"
                                style={{ color: '#4B4638' }}
                            >
                                {t('personality.label')}
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {(
                                    [
                                        {
                                            value: 'introvert',
                                            label: t(
                                                'personality.options.introvert',
                                            ),
                                        },
                                        {
                                            value: 'extrovert',
                                            label: t(
                                                'personality.options.extrovert',
                                            ),
                                        },
                                        {
                                            value: 'ambivert',
                                            label: t(
                                                'personality.options.ambivert',
                                            ),
                                        },
                                    ] as const
                                ).map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() =>
                                            setData(
                                                'personality_type',
                                                data.personality_type ===
                                                    opt.value
                                                    ? ''
                                                    : opt.value,
                                            )
                                        }
                                        className="rounded-lg border px-4 py-2 text-sm transition-colors"
                                        style={
                                            data.personality_type === opt.value
                                                ? {
                                                      background: '#2F5D50',
                                                      borderColor: '#2F5D50',
                                                      color: '#FFFFFF',
                                                  }
                                                : {
                                                      borderColor: '#DEDAD0',
                                                      color: '#33302A',
                                                  }
                                        }
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                            {errors.personality_type && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.personality_type}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                className="mb-1.5 block text-sm font-medium"
                                style={{ color: '#1F2620' }}
                            >
                                {t('languages.label')}
                            </label>
                            <p
                                className="mb-3 text-xs"
                                style={{ color: '#9A9382' }}
                            >
                                {t('languages.hint')}
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {LANGUAGES.map((lang) => {
                                    const active =
                                        data.languages.includes(lang);
                                    return (
                                        <button
                                            key={lang}
                                            type="button"
                                            onClick={() => toggleLanguage(lang)}
                                            className="rounded-lg border px-3.5 py-1.5 text-sm transition-colors"
                                            style={
                                                active
                                                    ? {
                                                          background: '#2F5D50',
                                                          borderColor:
                                                              '#2F5D50',
                                                          color: '#FFFFFF',
                                                      }
                                                    : {
                                                          borderColor:
                                                              '#DEDAD0',
                                                          color: '#33302A',
                                                      }
                                            }
                                        >
                                            {tCommon(`languageNames.${lang}`, {
                                                defaultValue: lang,
                                            })}
                                        </button>
                                    );
                                })}
                            </div>
                            {errors.languages && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.languages}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                className="mb-1.5 block text-sm"
                                style={{ color: '#4B4638' }}
                            >
                                {t('dailyRhythm.label')}
                            </label>
                            <p
                                className="mb-2 text-xs"
                                style={{ color: '#9A9382' }}
                            >
                                {t('dailyRhythm.hint')}
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {DAILY_RHYTHMS.map((value) => {
                                    const active =
                                        data.daily_rhythm.includes(value);
                                    return (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() =>
                                                toggleDailyRhythm(value)
                                            }
                                            className="rounded-lg border px-4 py-2 text-sm transition-colors"
                                            style={
                                                active
                                                    ? {
                                                          background: '#2F5D50',
                                                          borderColor:
                                                              '#2F5D50',
                                                          color: '#FFFFFF',
                                                      }
                                                    : {
                                                          borderColor:
                                                              '#DEDAD0',
                                                          color: '#33302A',
                                                      }
                                            }
                                        >
                                            {t(`dailyRhythm.options.${value}`)}
                                        </button>
                                    );
                                })}
                            </div>
                            {errors.daily_rhythm && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.daily_rhythm}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                className="mb-1.5 block text-sm font-medium"
                                style={{ color: '#1F2620' }}
                            >
                                {t('employmentStatus.label')}
                            </label>
                            <p
                                className="mb-3 text-xs"
                                style={{ color: '#9A9382' }}
                            >
                                {t('employmentStatus.hint')}
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {EMPLOYMENT_STATUSES.map((value) => {
                                    const active =
                                        data.employment_status.includes(value);
                                    return (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() =>
                                                toggleEmploymentStatus(value)
                                            }
                                            className="rounded-lg border px-3.5 py-1.5 text-sm transition-colors"
                                            style={
                                                active
                                                    ? {
                                                          background: '#2F5D50',
                                                          borderColor:
                                                              '#2F5D50',
                                                          color: '#FFFFFF',
                                                      }
                                                    : {
                                                          borderColor:
                                                              '#DEDAD0',
                                                          color: '#33302A',
                                                      }
                                            }
                                        >
                                            {t(
                                                `employmentStatus.options.${value}`,
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                            {errors.employment_status && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.employment_status}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                className="mb-1.5 block text-sm"
                                style={{ color: '#4B4638' }}
                            >
                                {t('birthDate.label')}
                            </label>
                            <input
                                type="date"
                                value={data.birth_date}
                                onChange={(e) =>
                                    setData('birth_date', e.target.value)
                                }
                                className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-[#2F5D50] sm:w-auto"
                                style={fieldStyle}
                            />
                            <p
                                className="mt-1 text-xs"
                                style={{ color: '#9A9382' }}
                            >
                                {t('birthDate.hint')}
                            </p>
                            {errors.birth_date && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.birth_date}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                className="mb-1.5 block text-sm"
                                style={{ color: '#4B4638' }}
                            >
                                {t('height.label')}
                            </label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="number"
                                    min={1}
                                    max={8}
                                    placeholder="5"
                                    value={data.height_feet}
                                    onChange={(e) =>
                                        setData('height_feet', e.target.value)
                                    }
                                    className="w-20 rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-[#2F5D50]"
                                    style={fieldStyle}
                                />
                                <span style={{ color: '#4B4638' }}>
                                    {t('height.feetUnit')}
                                </span>
                                <input
                                    type="number"
                                    min={0}
                                    max={11}
                                    placeholder="8"
                                    value={data.height_inches}
                                    onChange={(e) =>
                                        setData('height_inches', e.target.value)
                                    }
                                    className="w-20 rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-[#2F5D50]"
                                    style={fieldStyle}
                                />
                                <span style={{ color: '#4B4638' }}>
                                    {t('height.inchUnit')}
                                </span>
                            </div>
                            {(errors.height_feet || errors.height_inches) && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.height_feet || errors.height_inches}
                                </p>
                            )}
                        </div>
                        {textField('favorite_meal', t('favorites.meal'))}
                        {textField(
                            'favorite_restaurant',
                            t('favorites.restaurant'),
                        )}
                        {textField(
                            'favorite_music_genre',
                            t('favorites.musicGenre'),
                        )}
                        {textField('favorite_movie', t('favorites.movie'))}
                        {textField(
                            'favorite_activity',
                            t('favorites.activity'),
                        )}
                        {textField('favorite_website', t('favorites.website'))}
                        {textField(
                            'favorite_video_game',
                            t('favorites.videoGame'),
                        )}
                        {textField('favorite_artist', t('favorites.artist'))}
                        {textField(
                            'favorite_canada_place',
                            t('favorites.quebecPlace'),
                        )}

                        <div
                            className="border-t pt-6"
                            style={{ borderColor: '#EDEAE2' }}
                        >
                            <div className="mb-1 flex items-center justify-between">
                                <label
                                    className="text-sm font-medium"
                                    style={{ color: '#1F2620' }}
                                >
                                    {t('pets.sectionLabel', {
                                        count: data.pets.length,
                                        max: MAX_PETS,
                                    })}
                                </label>
                                <button
                                    type="button"
                                    onClick={addPet}
                                    disabled={data.pets.length >= MAX_PETS}
                                    className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition-colors hover:border-[#2F5D50] hover:text-[#2F5D50] disabled:opacity-40"
                                    style={{
                                        borderColor: '#DEDAD0',
                                        color: '#33302A',
                                    }}
                                >
                                    <Plus size={13} />
                                    {t('pets.addButton')}
                                </button>
                            </div>

                            <div className="mt-4 space-y-3">
                                {data.pets.map((pet, index) => (
                                    <div
                                        key={index}
                                        className="flex items-start gap-3"
                                    >
                                        <div className="grid flex-1 grid-cols-2 gap-2.5">
                                            <input
                                                type="text"
                                                placeholder={t(
                                                    'pets.speciesPlaceholder',
                                                )}
                                                value={pet.species}
                                                onChange={(e) =>
                                                    updatePet(
                                                        index,
                                                        'species',
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-[#2F5D50]"
                                                style={fieldStyle}
                                            />
                                            <input
                                                type="text"
                                                placeholder={t(
                                                    'pets.namePlaceholder',
                                                )}
                                                value={pet.name}
                                                onChange={(e) =>
                                                    updatePet(
                                                        index,
                                                        'name',
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-[#2F5D50]"
                                                style={fieldStyle}
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removePet(index)}
                                            className="flex-shrink-0 rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50"
                                            aria-label={t('pets.removeAlt')}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}

                                {data.pets.length === 0 && (
                                    <p
                                        className="text-sm"
                                        style={{ color: '#9A9382' }}
                                    >
                                        {t('pets.empty')}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-2.5 pt-1">
                            <input
                                type="checkbox"
                                id="is_single"
                                checked={data.is_single}
                                onChange={(e) =>
                                    setData('is_single', e.target.checked)
                                }
                                className="h-4 w-4"
                            />
                            <label
                                htmlFor="is_single"
                                className="text-sm"
                                style={{ color: '#4B4638' }}
                            >
                                {t('isSingle.label')}
                            </label>
                        </div>

                        <div
                            className="border-t pt-6"
                            style={{ borderColor: '#EDEAE2' }}
                        >
                            <label
                                className="mb-1.5 block text-sm font-medium"
                                style={{ color: '#1F2620' }}
                            >
                                {t('avoidTopics.label')}
                            </label>
                            <p
                                className="mb-3 text-xs"
                                style={{ color: '#9A9382' }}
                            >
                                {t('avoidTopics.hint')}
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {AVOID_TOPICS.map((value) => {
                                    const active =
                                        data.avoid_topics.includes(value);
                                    return (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() =>
                                                toggleAvoidTopic(value)
                                            }
                                            className="rounded-lg border px-3.5 py-1.5 text-sm transition-colors"
                                            style={
                                                active
                                                    ? {
                                                          background: '#2F5D50',
                                                          borderColor:
                                                              '#2F5D50',
                                                          color: '#FFFFFF',
                                                      }
                                                    : {
                                                          borderColor:
                                                              '#DEDAD0',
                                                          color: '#33302A',
                                                      }
                                            }
                                        >
                                            {t(`avoidTopics.options.${value}`)}
                                        </button>
                                    );
                                })}
                            </div>

                            {data.avoid_topics.includes('other') && (
                                <input
                                    type="text"
                                    value={data.avoid_topics_other}
                                    onChange={(e) =>
                                        setData(
                                            'avoid_topics_other',
                                            e.target.value,
                                        )
                                    }
                                    placeholder={t(
                                        'avoidTopics.otherPlaceholder',
                                    )}
                                    className="mt-3 w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-[#2F5D50]"
                                    style={fieldStyle}
                                />
                            )}
                            {errors.avoid_topics && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.avoid_topics}
                                </p>
                            )}
                            {errors.avoid_topics_other && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.avoid_topics_other}
                                </p>
                            )}
                        </div>

                        <div
                            className="border-t pt-6"
                            style={{ borderColor: '#EDEAE2' }}
                        >
                            <label
                                className="mb-1.5 block text-sm font-medium"
                                style={{ color: '#1F2620' }}
                            >
                                {t('relationshipGoal.label')}
                            </label>
                            <div className="mt-2 space-y-2">
                                {(
                                    [
                                        {
                                            value: 'new_relationships',
                                            label: t(
                                                'relationshipGoal.options.new_relationships',
                                            ),
                                        },
                                        {
                                            value: 'not_looking',
                                            label: t(
                                                'relationshipGoal.options.not_looking',
                                            ),
                                        },
                                    ] as const
                                ).map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() =>
                                            setData(
                                                'relationship_goal',
                                                data.relationship_goal ===
                                                    opt.value
                                                    ? ''
                                                    : opt.value,
                                            )
                                        }
                                        className="block w-full rounded-lg border px-4 py-2.5 text-left text-sm transition-colors"
                                        style={
                                            data.relationship_goal === opt.value
                                                ? {
                                                      background: '#2F5D50',
                                                      borderColor: '#2F5D50',
                                                      color: '#FFFFFF',
                                                  }
                                                : {
                                                      borderColor: '#DEDAD0',
                                                      color: '#33302A',
                                                  }
                                        }
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                            {errors.relationship_goal && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.relationship_goal}
                                </p>
                            )}
                        </div>

                        <div
                            className="border-t pt-6"
                            style={{ borderColor: '#EDEAE2' }}
                        >
                            <label
                                className="mb-1.5 block text-sm font-medium"
                                style={{ color: '#1F2620' }}
                            >
                                {t('meetingPreference.label')}
                            </label>
                            <div className="mt-2 flex flex-wrap gap-2">
                                {(
                                    [
                                        {
                                            value: 'in_person',
                                            label: t(
                                                'meetingPreference.options.in_person',
                                            ),
                                        },
                                        {
                                            value: 'virtual',
                                            label: t(
                                                'meetingPreference.options.virtual',
                                            ),
                                        },
                                        {
                                            value: 'both',
                                            label: t(
                                                'meetingPreference.options.both',
                                            ),
                                        },
                                    ] as const
                                ).map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() =>
                                            setData(
                                                'meeting_preference',
                                                data.meeting_preference ===
                                                    opt.value
                                                    ? ''
                                                    : opt.value,
                                            )
                                        }
                                        className="rounded-lg border px-4 py-2 text-sm transition-colors"
                                        style={
                                            data.meeting_preference ===
                                            opt.value
                                                ? {
                                                      background: '#2F5D50',
                                                      borderColor: '#2F5D50',
                                                      color: '#FFFFFF',
                                                  }
                                                : {
                                                      borderColor: '#DEDAD0',
                                                      color: '#33302A',
                                                  }
                                        }
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                            {errors.meeting_preference && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.meeting_preference}
                                </p>
                            )}
                        </div>

                        <div
                            className="border-t pt-6"
                            style={{ borderColor: '#EDEAE2' }}
                        >
                            <label
                                className="mb-1.5 block text-sm font-medium"
                                style={{ color: '#1F2620' }}
                            >
                                {t('relationshipRadius.label')}
                            </label>
                            <div className="mt-2 flex flex-wrap gap-2">
                                {RELATIONSHIP_RADIUS_OPTIONS.map((value) => (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() =>
                                            setData(
                                                'relationship_radius',
                                                data.relationship_radius ===
                                                    value
                                                    ? ''
                                                    : value,
                                            )
                                        }
                                        className="rounded-lg border px-4 py-2 text-sm transition-colors"
                                        style={
                                            data.relationship_radius === value
                                                ? {
                                                      background: '#2F5D50',
                                                      borderColor: '#2F5D50',
                                                      color: '#FFFFFF',
                                                  }
                                                : {
                                                      borderColor: '#DEDAD0',
                                                      color: '#33302A',
                                                  }
                                        }
                                    >
                                        {t(
                                            `relationshipRadius.options.${value}`,
                                        )}
                                    </button>
                                ))}
                            </div>
                            {errors.relationship_radius && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.relationship_radius}
                                </p>
                            )}
                        </div>

                        {/* Portfolio */}
                        <div
                            className="border-t pt-6"
                            style={{ borderColor: '#EDEAE2' }}
                        >
                            <div className="mb-1 flex items-center justify-between">
                                <label
                                    className="text-sm font-medium"
                                    style={{ color: '#1F2620' }}
                                >
                                    {t('portfolio.sectionLabel', {
                                        count: data.website_links.length,
                                        max: MAX_LINKS,
                                    })}
                                </label>
                                <button
                                    type="button"
                                    onClick={addLink}
                                    disabled={
                                        data.website_links.length >= MAX_LINKS
                                    }
                                    className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition-colors hover:border-[#2F5D50] hover:text-[#2F5D50] disabled:opacity-40"
                                    style={{
                                        borderColor: '#DEDAD0',
                                        color: '#33302A',
                                    }}
                                >
                                    <Plus size={13} />
                                    {t('portfolio.addButton')}
                                </button>
                            </div>

                            <div className="mt-4 space-y-4">
                                {data.website_links.map((link, index) => (
                                    <div
                                        key={index}
                                        className="rounded-xl border p-4"
                                        style={{ borderColor: '#EDEAE2' }}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="flex-1 space-y-2.5">
                                                <input
                                                    type="text"
                                                    placeholder={t(
                                                        'portfolio.titlePlaceholder',
                                                    )}
                                                    value={link.title}
                                                    onChange={(e) =>
                                                        updateLink(
                                                            index,
                                                            'title',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-[#2F5D50]"
                                                    style={fieldStyle}
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="https://..."
                                                    value={link.url}
                                                    onChange={(e) =>
                                                        updateLink(
                                                            index,
                                                            'url',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-[#2F5D50]"
                                                    style={fieldStyle}
                                                />
                                                <textarea
                                                    placeholder={t(
                                                        'portfolio.descriptionPlaceholder',
                                                    )}
                                                    value={link.description}
                                                    onChange={(e) =>
                                                        updateLink(
                                                            index,
                                                            'description',
                                                            e.target.value,
                                                        )
                                                    }
                                                    rows={2}
                                                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-[#2F5D50]"
                                                    style={fieldStyle}
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeLink(index)
                                                }
                                                className="flex-shrink-0 rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50"
                                                aria-label={t(
                                                    'portfolio.removeAlt',
                                                )}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}

                                {data.website_links.length === 0 && (
                                    <p
                                        className="text-sm"
                                        style={{ color: '#9A9382' }}
                                    >
                                        {t('portfolio.empty')}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div
                            className="border-t pt-6"
                            style={{ borderColor: '#EDEAE2' }}
                        >
                            <div className="mb-1 flex items-center justify-between">
                                <label
                                    className="text-sm font-medium"
                                    style={{ color: '#1F2620' }}
                                >
                                    {t('photoAlbums.sectionLabel', {
                                        count: data.photo_albums.length,
                                        max: MAX_PHOTO_ALBUMS,
                                    })}
                                </label>
                                <button
                                    type="button"
                                    onClick={addPhotoAlbum}
                                    disabled={
                                        data.photo_albums.length >=
                                        MAX_PHOTO_ALBUMS
                                    }
                                    className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition-colors hover:border-[#2F5D50] hover:text-[#2F5D50] disabled:opacity-40"
                                    style={{
                                        borderColor: '#DEDAD0',
                                        color: '#33302A',
                                    }}
                                >
                                    <Plus size={13} />
                                    {t('photoAlbums.addButton')}
                                </button>
                            </div>
                            <p
                                className="mb-3 text-xs"
                                style={{ color: '#9A9382' }}
                            >
                                {t('photoAlbums.hint')}
                            </p>

                            <div className="space-y-3">
                                {data.photo_albums.map((album, index) => (
                                    <div
                                        key={index}
                                        className="flex items-start gap-3"
                                    >
                                        <div className="flex-1 space-y-2.5">
                                            <input
                                                type="text"
                                                placeholder={t(
                                                    'photoAlbums.titlePlaceholder',
                                                )}
                                                value={album.title}
                                                onChange={(e) =>
                                                    updatePhotoAlbum(
                                                        index,
                                                        'title',
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-[#2F5D50]"
                                                style={fieldStyle}
                                            />
                                            <input
                                                type="text"
                                                placeholder="https://..."
                                                value={album.url}
                                                onChange={(e) =>
                                                    updatePhotoAlbum(
                                                        index,
                                                        'url',
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-[#2F5D50]"
                                                style={fieldStyle}
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                removePhotoAlbum(index)
                                            }
                                            className="flex-shrink-0 rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50"
                                            aria-label={t(
                                                'photoAlbums.removeAlt',
                                            )}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}

                                {data.photo_albums.length === 0 && (
                                    <p
                                        className="text-sm"
                                        style={{ color: '#9A9382' }}
                                    >
                                        {t('photoAlbums.empty')}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div
                            className="flex items-center gap-3 border-t pt-6"
                            style={{ borderColor: '#EDEAE2' }}
                        >
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-lg px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                                style={{ background: '#2F5D50' }}
                            >
                                {tCommon('actions.save')}
                            </button>
                            <Link
                                href={`/bio/${user.username}`}
                                className="text-sm"
                                style={{ color: '#6B6558' }}
                            >
                                {tCommon('actions.cancel')}
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
