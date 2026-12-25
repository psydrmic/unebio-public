import type { PropsWithChildren } from 'react';

export default function ClimatLayout({ children }: PropsWithChildren) {
    return (
        <div className="bg-background text-foreground min-h-screen">
            <main className="mx-auto w-full max-w-5xl px-4 py-8">
                {children}
            </main>
        </div>
    );
}
