import { Head, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

type SeoHeadProps = {
    title: string;
    description?: string;
    /** Chemin ou URL absolue de l'image Open Graph/Twitter (1200x630 idéal). */
    image?: string;
    /** 'website' par défaut, 'profile' pour une page Bio, 'article' pour une actu, etc. */
    type?: string;
    /**
     * Empêche l'indexation par les moteurs de recherche (page privée par
     * consentement, brouillon, etc.). Toujours utilisé pour une page qui ne
     * doit pas apparaître dans les résultats de recherche.
     */
    noindex?: boolean;
    /** Balises <script type="application/ld+json"> supplémentaires (JSON-LD). */
    children?: ReactNode;
};

/**
 * En-tête SEO réutilisable pour une page Inertia publique : titre, meta
 * description, URL canonique, Open Graph et Twitter Card. À utiliser à la
 * place d'un <Head> nu dès qu'une page est destinée à être visible/indexable
 * sur le Web public.
 */
export default function SeoHead({
    title,
    description,
    image,
    type = 'website',
    noindex = false,
    children,
}: SeoHeadProps) {
    const { name, publicUrl, canonicalUrl } = usePage().props;

    const absoluteImage = image
        ? image.startsWith('http')
            ? image
            : `${publicUrl}${image.startsWith('/') ? '' : '/'}${image}`
        : `${publicUrl}/images/cover.jpg`;

    return (
        <Head title={title}>
            {description && <meta name="description" content={description} />}
            <link rel="canonical" href={canonicalUrl} />

            {noindex ? (
                <meta name="robots" content="noindex, nofollow" />
            ) : (
                <meta name="robots" content="index, follow" />
            )}

            <meta property="og:site_name" content={name} />
            <meta property="og:title" content={title} />
            {description && (
                <meta property="og:description" content={description} />
            )}
            <meta property="og:type" content={type} />
            <meta property="og:url" content={canonicalUrl} />
            <meta property="og:image" content={absoluteImage} />

            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={title} />
            {description && (
                <meta name="twitter:description" content={description} />
            )}
            <meta name="twitter:image" content={absoluteImage} />

            {children}
        </Head>
    );
}
