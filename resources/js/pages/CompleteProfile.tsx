import { Head, useForm } from '@inertiajs/react';
import type { FormEventHandler } from 'react';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CANADA_CITIES } from '@/lib/canada-cities';
import { compressImage } from '@/lib/compress-image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

type Props = {
    user: {
        name: string;
        username: string | null;
        city: string | null;
        avatarUrl: string | null;
    };
};

export default function CompleteProfile({ user }: Props) {
    const { t } = useTranslation('settings');
    const { data, setData, post, processing, errors } = useForm({
        username: user.username ?? '',
        city: user.city ?? '',
        avatar: null as File | null,
        _method: 'put',
    });

    const [avatarPreview, setAvatarPreview] = useState<string | null>(
        user.avatarUrl,
    );

    const [citySearch, setCitySearch] = useState(user.city ?? '');
    const [showCitySuggestions, setShowCitySuggestions] = useState(false);
    const blurTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);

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

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        // PHP ne parse pas correctement le corps d'une vraie requête PUT
        // en multipart/form-data (aucun champ, même texte, n'arrive au
        // serveur) — on envoie donc un POST avec _method spoofé, comme
        // pour l'édition des groupes/découvertes/vidéos.
        post('/complete-profile', { forceFormData: true });
    };

    return (
        <>
            <Head title={t('completeProfile.title')} />

            <div className="flex min-h-screen items-center justify-center bg-[#EFEDE7] px-4 py-12">
                <div className="w-full max-w-lg rounded-2xl border border-[#DEDAD0] bg-white p-8 shadow-sm sm:p-10">
                    <h1 className="text-2xl font-semibold text-[#1F2620] sm:text-3xl">
                        {t('completeProfile.title')}
                    </h1>

                    <p className="mt-2 text-sm text-[#6B6558]">
                        {t('completeProfile.welcome', { name: user.name })}
                    </p>

                    <form onSubmit={submit} className="mt-8 space-y-6">
                        <div>
                            <label
                                htmlFor="avatar"
                                className="mb-1.5 block text-sm text-[#4B4638]"
                            >
                                {t('completeProfile.avatar.label')}
                            </label>

                            <div className="flex items-center gap-4">
                                {avatarPreview ? (
                                    <img
                                        src={avatarPreview}
                                        alt={t(
                                            'completeProfile.avatar.previewAlt',
                                        )}
                                        className="h-16 w-16 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="h-16 w-16 rounded-full bg-[#EFEDE7]" />
                                )}

                                <Input
                                    id="avatar"
                                    type="file"
                                    accept="image/*"
                                    required={!avatarPreview}
                                    onChange={async (e) => {
                                        const file =
                                            e.target.files?.[0] ?? null;
                                        if (!file) {
                                            setData('avatar', null);
                                            return;
                                        }

                                        setAvatarPreview(
                                            URL.createObjectURL(file),
                                        );

                                        const compressed =
                                            await compressImage(file);
                                        setData('avatar', compressed);
                                    }}
                                />
                            </div>

                            <p className="mt-1.5 text-xs text-[#6B6558]">
                                {t('completeProfile.avatar.help')}
                            </p>

                            {errors.avatar && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.avatar}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="username"
                                className="mb-1.5 block text-sm text-[#4B4638]"
                            >
                                {t('completeProfile.username.label')}
                            </label>

                            <Input
                                id="username"
                                type="text"
                                value={data.username}
                                onChange={(e) =>
                                    setData('username', e.target.value)
                                }
                                placeholder={t(
                                    'completeProfile.username.placeholder',
                                )}
                                autoFocus
                                required
                            />

                            <p className="mt-1.5 text-xs text-[#6B6558]">
                                {t('completeProfile.username.help')}
                            </p>

                            {errors.username && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.username}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="city"
                                className="mb-1.5 block text-sm text-[#4B4638]"
                            >
                                {t('completeProfile.city.label')}
                            </label>

                            <div className="relative">
                                <input
                                    id="city"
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
                                        blurTimeout.current = setTimeout(
                                            () => setShowCitySuggestions(false),
                                            150,
                                        );
                                    }}
                                    placeholder={t(
                                        'completeProfile.city.placeholder',
                                    )}
                                    className="w-full rounded-lg border border-[#DEDAD0] bg-white px-3.5 py-2.5 text-sm text-[#1F2620] outline-none focus:border-[#2F5D50]"
                                    required
                                />

                                {showCitySuggestions &&
                                    citySuggestions.length > 0 && (
                                        <div className="absolute z-10 mt-1 w-full rounded-lg border border-[#DEDAD0] bg-white shadow-sm">
                                            {citySuggestions.map((city) => (
                                                <button
                                                    key={city}
                                                    type="button"
                                                    onMouseDown={(e) =>
                                                        e.preventDefault()
                                                    }
                                                    onClick={() => {
                                                        clearTimeout(
                                                            blurTimeout.current,
                                                        );
                                                        selectCity(city);
                                                    }}
                                                    className="block w-full px-3.5 py-2 text-left text-sm text-[#1F2620] transition-colors hover:bg-[#F3F1EA]"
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

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={
                                processing ||
                                !data.city ||
                                !data.username ||
                                (!avatarPreview && !data.avatar)
                            }
                        >
                            {processing && <Spinner />}
                            {t('completeProfile.submit')}
                        </Button>
                    </form>
                </div>
            </div>
        </>
    );
}
