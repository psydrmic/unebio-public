import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import AdminLayout from '@/layouts/admin-layout';

type Stats = {
    totalUsers: number;
    suspendedUsers: number;
    totalPosts: number;
    totalComments: number;
    totalClassifiedAds: number;
    pendingReports: number;
    newUsersLast7Days: number;
    activeLast7Days: number;
};

type PageProps = {
    stats: Stats;
    signupsByDay: { day: string; count: number }[];
};

function StatCard({ label, value }: { label: string; value: number }) {
    return (
        <div className="border-sidebar-border/70 dark:border-sidebar-border rounded-xl border p-4">
            <p className="text-muted-foreground text-xs">{label}</p>
            <p className="text-2xl font-semibold">{value}</p>
        </div>
    );
}

export default function AdminDashboard({ stats, signupsByDay }: PageProps) {
    const { t } = useTranslation('admin');

    return (
        <AdminLayout>
            <Head title={t('dashboard.pageTitle')} />

            <h1 className="mb-4 text-2xl font-semibold">
                {t('dashboard.heading')}
            </h1>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                <StatCard
                    label={t('dashboard.stats.users')}
                    value={stats.totalUsers}
                />
                <StatCard
                    label={t('dashboard.stats.suspendedUsers')}
                    value={stats.suspendedUsers}
                />
                <StatCard
                    label={t('dashboard.stats.newUsersLast7Days')}
                    value={stats.newUsersLast7Days}
                />
                <StatCard
                    label={t('dashboard.stats.activeLast7Days')}
                    value={stats.activeLast7Days}
                />
                <StatCard
                    label={t('dashboard.stats.posts')}
                    value={stats.totalPosts}
                />
                <StatCard
                    label={t('dashboard.stats.comments')}
                    value={stats.totalComments}
                />
                <StatCard
                    label={t('dashboard.stats.classifiedAds')}
                    value={stats.totalClassifiedAds}
                />
                <StatCard
                    label={t('dashboard.stats.pendingReports')}
                    value={stats.pendingReports}
                />
            </div>

            {signupsByDay.length > 0 && (
                <div className="border-sidebar-border/70 dark:border-sidebar-border mt-6 rounded-xl border p-4">
                    <p className="mb-3 text-sm font-medium">
                        {t('dashboard.signupsChart.title')}
                    </p>
                    <div
                        className="flex items-end gap-1"
                        style={{ height: 100 }}
                    >
                        {signupsByDay.map((d) => {
                            const max = Math.max(
                                ...signupsByDay.map((s) => s.count),
                                1,
                            );
                            return (
                                <div
                                    key={d.day}
                                    className="bg-primary min-w-[8px] flex-1 rounded-t"
                                    style={{
                                        height: `${(d.count / max) * 100}%`,
                                    }}
                                    title={t('dashboard.signupsChart.tooltip', {
                                        day: d.day,
                                        count: d.count,
                                    })}
                                />
                            );
                        })}
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
