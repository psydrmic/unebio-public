import { Form, Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import AdminLayout from '@/layouts/admin-layout';

type AdminUser = {
    id: number;
    name: string;
    username: string | null;
    email: string;
    avatarUrl: string | null;
    city: string | null;
    isSuspended: boolean;
    isEmailVerified: boolean;
    suspensionReason: string | null;
    postsCount: number;
    reportsReceivedCount: number;
    createdAt: string;
};

type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    links: { url: string | null; label: string; active: boolean }[];
};

type PageProps = {
    users: Paginated<AdminUser>;
    search: string;
};

export default function AdminUsersIndex({ users, search }: PageProps) {
    const [suspendingId, setSuspendingId] = useState<number | null>(null);
    const { t } = useTranslation('admin');
    const { t: tCommon } = useTranslation('common');

    return (
        <AdminLayout>
            <Head title={t('users.pageTitle')} />

            <h1 className="mb-4 text-2xl font-semibold">
                {t('users.heading')}
            </h1>

            <form
                method="get"
                className="mb-4 flex gap-2"
                onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    router.get(
                        '/admin/users',
                        { search: formData.get('search') },
                        { preserveState: true },
                    );
                }}
            >
                <input
                    type="text"
                    name="search"
                    defaultValue={search}
                    placeholder={t('users.searchPlaceholder')}
                    className="border-sidebar-border/70 dark:border-sidebar-border w-full max-w-xs rounded-lg border px-3 py-1.5 text-sm"
                />
                <button
                    type="submit"
                    className="rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-neutral-50 dark:hover:bg-neutral-900"
                >
                    {t('users.searchButton')}
                </button>
            </form>

            <div className="border-sidebar-border/70 dark:border-sidebar-border divide-sidebar-border/70 dark:divide-sidebar-border divide-y overflow-hidden rounded-xl border">
                {users.data.map((user) => (
                    <div
                        key={user.id}
                        className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                        <div className="flex min-w-0 items-center gap-3">
                            {user.avatarUrl ? (
                                <img
                                    src={user.avatarUrl}
                                    alt={user.name}
                                    className="h-10 w-10 shrink-0 rounded-full object-cover"
                                />
                            ) : (
                                <div className="bg-muted h-10 w-10 shrink-0 rounded-full" />
                            )}
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium">
                                    {user.name}{' '}
                                    {user.isSuspended && (
                                        <span className="ml-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-950 dark:text-red-400">
                                            {t('users.suspended')}
                                        </span>
                                    )}
                                    {!user.isEmailVerified && (
                                        <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-950 dark:text-amber-400">
                                            {t('users.emailUnverified')}
                                        </span>
                                    )}
                                </p>
                                <p className="text-muted-foreground truncate text-xs">
                                    @{user.username} · {user.email}
                                    {user.city && ` · ${user.city}`}
                                </p>
                                <p className="text-muted-foreground text-xs">
                                    {t('users.postsCount', {
                                        count: user.postsCount,
                                    })}{' '}
                                    ·{' '}
                                    {t('users.reportsCount', {
                                        count: user.reportsReceivedCount,
                                    })}{' '}
                                    ·{' '}
                                    {t('users.registeredOn', {
                                        date: user.createdAt,
                                    })}
                                </p>
                            </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap gap-2">
                            <Link
                                href={`/bio/${user.username}`}
                                className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-neutral-50 dark:hover:bg-neutral-900"
                            >
                                {t('users.viewBio')}
                            </Link>

                            {!user.isEmailVerified && (
                                <Form
                                    method="post"
                                    action={`/admin/users/${user.id}/verify-email`}
                                    options={{ preserveScroll: true }}
                                    onBefore={() =>
                                        confirm(
                                            t('users.verifyEmailConfirm', {
                                                email: user.email,
                                            }),
                                        )
                                    }
                                >
                                    {({ processing }) => (
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="rounded-lg border border-green-600 px-3 py-1.5 text-xs font-medium text-green-600 hover:bg-green-50 dark:border-green-400 dark:text-green-400 dark:hover:bg-green-950/30"
                                        >
                                            {t('users.verifyEmail')}
                                        </button>
                                    )}
                                </Form>
                            )}

                            {user.isSuspended ? (
                                <Form
                                    method="post"
                                    action={`/admin/users/${user.id}/unsuspend`}
                                    options={{ preserveScroll: true }}
                                >
                                    {({ processing }) => (
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="rounded-lg border border-green-600 px-3 py-1.5 text-xs font-medium text-green-600 hover:bg-green-50 dark:border-green-400 dark:text-green-400 dark:hover:bg-green-950/30"
                                        >
                                            {t('users.reactivate')}
                                        </button>
                                    )}
                                </Form>
                            ) : suspendingId === user.id ? (
                                <Form
                                    method="post"
                                    action={`/admin/users/${user.id}/suspend`}
                                    options={{ preserveScroll: true }}
                                    onSuccess={() => setSuspendingId(null)}
                                    className="flex items-center gap-1"
                                >
                                    {({ processing }) => (
                                        <>
                                            <input
                                                type="text"
                                                name="reason"
                                                placeholder={t(
                                                    'users.reasonPlaceholder',
                                                )}
                                                className="border-sidebar-border/70 dark:border-sidebar-border rounded-lg border px-2 py-1.5 text-xs"
                                                autoFocus
                                            />
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="rounded-lg border border-red-600 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-400 dark:text-red-400 dark:hover:bg-red-950/30"
                                            >
                                                {t('users.confirm')}
                                            </button>
                                        </>
                                    )}
                                </Form>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setSuspendingId(user.id)}
                                    className="rounded-lg border border-red-600 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-400 dark:text-red-400 dark:hover:bg-red-950/30"
                                >
                                    {t('users.suspend')}
                                </button>
                            )}

                            <Form
                                method="delete"
                                action={`/admin/users/${user.id}`}
                                options={{ preserveScroll: true }}
                                onBefore={() =>
                                    confirm(
                                        t('users.deleteConfirm', {
                                            name: user.name,
                                        }),
                                    )
                                }
                            >
                                {({ processing }) => (
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded-lg border px-3 py-1.5 text-xs font-medium text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-900"
                                    >
                                        {tCommon('actions.delete')}
                                    </button>
                                )}
                            </Form>
                        </div>
                    </div>
                ))}

                {users.data.length === 0 && (
                    <p className="text-muted-foreground p-6 text-center text-sm">
                        {t('users.empty')}
                    </p>
                )}
            </div>

            {users.last_page > 1 && (
                <div className="mt-4 flex justify-center gap-2">
                    {users.links.map((link, i) => (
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
        </AdminLayout>
    );
}
