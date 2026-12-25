import * as React from 'react';
import { SidebarInset } from '@/components/ui/sidebar';
import type { AppVariant } from '@/types';

type Props = React.ComponentProps<'main'> & {
    variant?: AppVariant;
};

// Inertia remet automatiquement le défilement en haut à chaque navigation,
// mais seulement sur les éléments portant l'attribut `scroll-region` —
// sans lui, notre zone de contenu (qui défile elle-même, indépendamment
// de la fenêtre du navigateur) reste où elle était entre deux pages.
const scrollRegionProp = { 'scroll-region': '' } as Record<string, string>;

export function AppContent({ variant = 'sidebar', children, ...props }: Props) {
    if (variant === 'sidebar') {
        return (
            <SidebarInset {...props} {...scrollRegionProp}>
                {children}
            </SidebarInset>
        );
    }

    return (
        <main
            className="mx-auto flex h-full w-full max-w-7xl flex-1 flex-col gap-4 rounded-xl"
            {...props}
            {...scrollRegionProp}
        >
            {children}
        </main>
    );
}
