import { Head, Link, router, usePage } from '@inertiajs/react';
import { Heart, MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';
import { dashboard } from '@/routes';

type CityUser = {
    id: number;
    name: string;
    username: string;
    avatarUrl: string | null;
    isSingle: boolean | null;
};

type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    links: { url: string | null; label: string; active: boolean }[];
};

type DashboardProps = {
    city: string | null;
    cityUsers: Paginated<CityUser> | null;
};

export default function Voisins({ city, cityUsers }: DashboardProps) {
    const { t } = useTranslation('voisins');
    const { auth } = usePage().props as { auth: { user: { id: number } } };

    const startConversation = (userId: number) => {
        router.post('/conversations', { user_id: userId });
    };

    return (
        <>
            <Head title={t('title')} />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                {!city && (
                    <div className="border-sidebar-border/70 dark:border-sidebar-border rounded-xl border p-6 text-center">
                        <p className="text-muted-foreground text-sm">
                            {t('noCity.text')}
                        </p>
                        <Link
                            href="/bio/edit"
                            className="mt-3 inline-block text-sm font-medium underline"
                        >
                            {t('noCity.editProfile')}
                        </Link>
                    </div>
                )}

                {city && (
                    <>
                        <div className="flex items-center justify-between gap-2">
                            <h1 className="text-2xl font-semibold">
                                {t('membersIn', { city })}
                            </h1>
                            <Link
                                href="/relations"
                                className="border-sidebar-border/70 dark:border-sidebar-border rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900"
                            >
                                {t('findRelations')}
                            </Link>
                        </div>

                        {cityUsers && cityUsers.data.length > 0 ? (
                            <>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                                    {cityUsers.data.map((profile) => (
                                        <div
                                            key={profile.id}
                                            className="border-sidebar-border/70 dark:border-sidebar-border flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-colors hover:border-neutral-400"
                                        >
                                            <Link
                                                href={`/bio/${profile.username}`}
                                                className="flex flex-col items-center gap-2"
                                            >
                                                {profile.avatarUrl ? (
                                                    <img
                                                        src={profile.avatarUrl}
                                                        alt={profile.name}
                                                        className="h-[200px] w-[200px] rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="bg-muted h-[200px] w-[200px] rounded-full" />
                                                )}
                                                <div>
                                                    <p className="text-sm leading-tight font-medium">
                                                        {profile.name}
                                                    </p>
                                                    <p className="text-muted-foreground text-xs">
                                                        @{profile.username}
                                                    </p>
                                                    {profile.isSingle && (
                                                        <p className="mt-0.5 flex items-center justify-center gap-1 text-[11px] font-medium text-rose-500">
                                                            <Heart className="h-3 w-3" />
                                                            {t('single')}
                                                        </p>
                                                    )}
                                                </div>
                                            </Link>

                                            {profile.id !== auth.user.id && (
                                                <button
                                                    onClick={() =>
                                                        startConversation(
                                                            profile.id,
                                                        )
                                                    }
                                                    className="mt-1 inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-xs font-medium transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900"
                                                >
                                                    <MessageCircle className="h-3.5 w-3.5" />
                                                    {t('write')}
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {cityUsers.last_page > 1 && (
                                    <div className="flex justify-center gap-2 pt-2">
                                        {cityUsers.links.map((link, i) => (
                                            <Link
                                                key={i}
                                                href={link.url ?? '#'}
                                                className={`rounded px-3 py-1 text-sm ${
                                                    link.active
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'border'
                                                } ${!link.url ? 'pointer-events-none opacity-50' : ''}`}
                                            >
                                                {link.label
                                                    .replace('&laquo;', '«')
                                                    .replace('&raquo;', '»')}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </>
                        ) : (
                            <p className="text-muted-foreground text-sm">
                                {t('noOneInCity', { city })}
                            </p>
                        )}
                    </>
                )}
            </div>
        </>
    );
}

Voisins.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('voisins:title'),
            href: dashboard(),
        },
    ],
});
