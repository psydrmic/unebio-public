import { sanitizePostHtml } from '@/lib/sanitize-post-html';

/**
 * Affiche le contenu (HTML) d'un post, assaini côté client avant
 * injection dans le DOM. Fonctionne aussi pour d'anciens posts stockés
 * en texte brut (aucune balise à retirer, le texte s'affiche tel quel).
 */
export default function PostContent({
    html,
    className,
}: {
    html: string;
    className?: string;
}) {
    return (
        <div
            className={`[&_a]:text-primary break-words whitespace-pre-wrap [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:italic [&_li]:ml-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 ${className ?? ''}`}
            dangerouslySetInnerHTML={{ __html: sanitizePostHtml(html) }}
        />
    );
}
