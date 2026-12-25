import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export default function AdminLayout({ children }: { children: ReactNode }) {
    const { t } = useTranslation('admin');
    const { url } = usePage();

    const ADMIN_NAV = [
        { title: t('nav.dashboard'), href: '/admin' },
        { title: t('nav.users'), href: '/admin/users' },
        { title: t('nav.posts'), href: '/admin/posts' },
        { title: t('nav.comments'), href: '/admin/comments' },
        { title: t('nav.classifiedAds'), href: '/admin/classified-ads' },
        { title: t('nav.reports'), href: '/admin/reports' },
        { title: t('nav.groups'), href: '/admin/groups' },
        { title: t('nav.groupPosts'), href: '/admin/group-posts' },
        { title: t('nav.videos'), href: '/admin/videos' },
        { title: t('nav.conversations'), href: '/admin/conversations' },
    ];

    return (
        <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 p-4 lg:flex-row">
            <nav className="border-sidebar-border/70 dark:border-sidebar-border flex shrink-0 flex-row gap-1 overflow-x-auto rounded-xl border p-2 lg:w-48 lg:flex-col lg:overflow-visible">
                {ADMIN_NAV.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                            url === item.href ||
                            (item.href !== '/admin' &&
                                url.startsWith(item.href))
                                ? 'bg-primary text-primary-foreground'
                                : 'hover:bg-neutral-100 dark:hover:bg-neutral-900'
                        }`}
                    >
                        {item.title}
                    </Link>
                ))}
            </nav>

            <div className="min-w-0 flex-1">{children}</div>
        </div>
    );
}
