import DOMPurify from 'dompurify';

/**
 * Le contenu des posts est stocké en HTML (produit par l'éditeur Tiptap
 * dans post-editor.tsx). On limite volontairement les balises/attributs
 * autorisés à ce que la barre d'outils peut réellement produire, pour
 * qu'un contenu stocké avant ce changement (texte brut) ou falsifié ne
 * puisse pas injecter de script/attribut dangereux à l'affichage.
 */
const ALLOWED_TAGS = [
    'p',
    'br',
    'strong',
    'em',
    's',
    'ul',
    'ol',
    'li',
    'blockquote',
    'a',
];
const ALLOWED_ATTR = ['href', 'target', 'rel'];

export function sanitizePostHtml(html: string): string {
    return DOMPurify.sanitize(html, { ALLOWED_TAGS, ALLOWED_ATTR });
}

/**
 * Réduit le contenu HTML d'un post à du texte brut, pour les aperçus qui
 * n'ont pas besoin de mise en forme (ex. panneau admin) et affichaient
 * jusqu'ici le contenu brut sans le moindre risque XSS (React échappe le
 * texte) — on garde cette même absence de risque en repassant par
 * DOMPurify avec aucune balise autorisée plutôt qu'en injectant du HTML.
 */
export function stripPostHtml(html: string): string {
    return DOMPurify.sanitize(html, { ALLOWED_TAGS: [] });
}
