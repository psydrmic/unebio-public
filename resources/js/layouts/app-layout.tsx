import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

export default function AppLayout({
    breadcrumbs = [],
    contentClassName,
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    contentClassName?: string;
    children: React.ReactNode;
}) {
    return (
        <AppLayoutTemplate
            breadcrumbs={breadcrumbs}
            contentClassName={contentClassName}
        >
            {children}
        </AppLayoutTemplate>
    );
}
