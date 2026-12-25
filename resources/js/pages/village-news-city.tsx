import { Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Camera } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';
import PostItem from '@/components/post-item';
import SeoHead from '@/components/seo-head';
import type { Post } from '@/types';

type VillageNewsCityProps = {
    city: string;
    posts: Post[];
};

function cityAvatarUrl(city: string): string {
    return `https://api.dicebear.com/7.x/shapes/svg?seed=${encodeURIComponent(city)}`;
}

export default function VillageNewsCity({ city, posts }: VillageNewsCityProps) {
    const { t } = useTranslation('villageNews');
    const { auth } = usePage().props as { auth: { user: { id: number } } };
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        content: '',
        image: null as File | null,
        city,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/village-news', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset('content', 'image');
                setImagePreview(null);
            },
        });
    };

    return (
        <>
            <SeoHead
                title={t('cityView.pageTitle', { city })}
                description={t('cityView.seoDescription', { city })}
            />
            <div className="mx-auto flex h-full w-full max-w-2xl flex-1 flex-col gap-4 p-4">
                <div className="flex items-center gap-3">
                    <Link
                        href="/village-news"
                        className="text-muted-foreground hover:text-foreground shrink-0"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                    <img
                        src={cityAvatarUrl(city)}
                        alt={city}
                        className="h-12 w-12 shrink-0 rounded-full object-cover"
                    />
                    <div>
                        <h1 className="text-2xl font-semibold">{city}</h1>
                        <p className="text-muted-foreground text-sm">
                            {t('cityView.newsCount', { count: posts.length })}
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={submit}
                    className="space-y-3 rounded-xl border p-4"
                >
                    <textarea
                        value={data.content}
                        onChange={(e) => setData('content', e.target.value)}
                        placeholder={t('cityView.contentPlaceholder', {
                            city,
                        })}
                        rows={3}
                        className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                    />
                    {errors.content && (
                        <p className="text-xs text-red-600">{errors.content}</p>
                    )}

                    {imagePreview && (
                        <img
                            src={imagePreview}
                            alt={t('cityView.previewAlt')}
                            className="bg-muted max-h-60 w-full rounded-lg object-contain"
                        />
                    )}

                    <label className="text-muted-foreground flex w-fit cursor-pointer items-center gap-1.5 text-xs">
                        <Camera className="h-4 w-4" />
                        {t('cityView.addImage')}
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                    setData('image', file);
                                    setImagePreview(URL.createObjectURL(file));
                                }
                            }}
                        />
                    </label>
                    {errors.image && (
                        <p className="text-xs text-red-600">{errors.image}</p>
                    )}

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50"
                        >
                            {t('cityView.publish')}
                        </button>
                    </div>
                </form>

                <div className="space-y-4">
                    {posts.length === 0 && (
                        <p className="text-muted-foreground text-center text-sm">
                            {t('cityView.empty', { city })}
                        </p>
                    )}

                    {posts.map((p) => (
                        <PostItem
                            key={p.id}
                            post={p}
                            isOwner={p.user.id === auth.user.id}
                        />
                    ))}
                </div>
            </div>
        </>
    );
}

VillageNewsCity.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('villageNews:title'),
            href: '/village-news',
        },
    ],
});
