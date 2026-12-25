import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import {
    Bold,
    Italic,
    List,
    ListOrdered,
    Quote,
    Strikethrough,
} from 'lucide-react';
import { forwardRef, useImperativeHandle, useState } from 'react';
import { useTranslation } from 'react-i18next';

export type PostEditorHandle = {
    insertText: (text: string) => void;
    clear: () => void;
};

type PostEditorProps = {
    name: string;
    initialContent?: string;
    placeholder?: string;
    className?: string;
};

function ToolbarButton({
    onClick,
    active,
    label,
    children,
}: {
    onClick: () => void;
    active: boolean;
    label: string;
    children: React.ReactNode;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            title={label}
            aria-label={label}
            aria-pressed={active}
            className={`rounded p-1.5 transition-colors ${
                active
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
        >
            {children}
        </button>
    );
}

/**
 * Éditeur de texte enrichi (Tiptap) pour le contenu d'un post. Le champ
 * réellement soumis avec le formulaire est un <input type="hidden"> —
 * les composants <Form> d'Inertia lisent leurs données via FormData sur
 * les éléments nommés du DOM, exactement comme un <textarea> classique,
 * donc ce composant reste un remplacement direct de <Textarea name="content">.
 */
const PostEditor = forwardRef<PostEditorHandle, PostEditorProps>(
    function PostEditor({ name, initialContent, placeholder, className }, ref) {
        const { t } = useTranslation('posts');
        // Source de vérité pour le <input type="hidden"> ci-dessous : mise
        // à jour via le callback onUpdate de Tiptap (déclenché de façon
        // fiable à chaque changement de contenu), plutôt qu'en relisant
        // editor.getHTML() pendant le rendu — cette dernière approche
        // dépendait de shouldRerenderOnTransaction pour se rafraîchir et
        // ne synchronisait pas correctement le contenu en production.
        const [html, setHtml] = useState(initialContent || '');

        const editor = useEditor({
            extensions: [
                // Seules les marques/nœuds exposés par la barre d'outils
                // ci-dessous sont activés : la liste doit rester alignée
                // avec ALLOWED_TAGS dans sanitize-post-html.ts, sinon un
                // raccourci markdown (ex. ``` pour un bloc de code) pourrait
                // produire un contenu silencieusement dépouillé à l'affichage.
                // StarterKit inclut déjà l'extension Link depuis Tiptap v3
                // (configurable via l'option `link` ci-dessous) — en
                // ajouter une deuxième séparément produit un conflit de
                // noms d'extension dupliqués qui déstabilise l'éditeur.
                StarterKit.configure({
                    heading: false,
                    code: false,
                    codeBlock: false,
                    horizontalRule: false,
                    link: { openOnClick: false, autolink: true },
                }),
                Placeholder.configure({ placeholder }),
            ],
            content: initialContent || '',
            onUpdate: ({ editor }) => setHtml(editor.getHTML()),
            editorProps: {
                attributes: {
                    class: 'min-h-[4.5rem] px-3 py-2 focus:outline-none whitespace-pre-wrap break-words [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:italic [&_li]:ml-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5',
                },
            },
            // Le rendu HTML côté serveur/client doit être identique lors de
            // l'hydratation Inertia, sans quoi Tiptap se plaint d'un
            // mismatch — l'éditeur n'a de toute façon de sens que côté
            // client (contentEditable).
            immediatelyRender: false,
            // Depuis Tiptap v3, useEditor() ne redéclenche plus de rendu
            // React à chaque frappe par défaut (optimisation) — sans ça,
            // le <input type="hidden"> ci-dessous reste bloqué sur sa
            // valeur initiale (vide) et le contenu tapé n'est jamais
            // envoyé au serveur.
            shouldRerenderOnTransaction: true,
        });

        useImperativeHandle(ref, () => ({
            insertText: (text: string) => {
                editor?.chain().focus().insertContent(text).run();
            },
            clear: () => {
                editor?.commands.clearContent();
                setHtml('');
            },
        }));

        if (!editor) return null;

        return (
            <div
                className={`focus-within:ring-ring rounded-md border focus-within:ring-1 ${className ?? ''}`}
            >
                <div className="flex items-center gap-0.5 border-b p-1">
                    <ToolbarButton
                        onClick={() =>
                            editor.chain().focus().toggleBold().run()
                        }
                        active={editor.isActive('bold')}
                        label={t('form.editor.bold')}
                    >
                        <Bold className="h-3.5 w-3.5" />
                    </ToolbarButton>
                    <ToolbarButton
                        onClick={() =>
                            editor.chain().focus().toggleItalic().run()
                        }
                        active={editor.isActive('italic')}
                        label={t('form.editor.italic')}
                    >
                        <Italic className="h-3.5 w-3.5" />
                    </ToolbarButton>
                    <ToolbarButton
                        onClick={() =>
                            editor.chain().focus().toggleStrike().run()
                        }
                        active={editor.isActive('strike')}
                        label={t('form.editor.strike')}
                    >
                        <Strikethrough className="h-3.5 w-3.5" />
                    </ToolbarButton>
                    <ToolbarButton
                        onClick={() =>
                            editor.chain().focus().toggleBulletList().run()
                        }
                        active={editor.isActive('bulletList')}
                        label={t('form.editor.bulletList')}
                    >
                        <List className="h-3.5 w-3.5" />
                    </ToolbarButton>
                    <ToolbarButton
                        onClick={() =>
                            editor.chain().focus().toggleOrderedList().run()
                        }
                        active={editor.isActive('orderedList')}
                        label={t('form.editor.orderedList')}
                    >
                        <ListOrdered className="h-3.5 w-3.5" />
                    </ToolbarButton>
                    <ToolbarButton
                        onClick={() =>
                            editor.chain().focus().toggleBlockquote().run()
                        }
                        active={editor.isActive('blockquote')}
                        label={t('form.editor.quote')}
                    >
                        <Quote className="h-3.5 w-3.5" />
                    </ToolbarButton>
                </div>

                <EditorContent editor={editor} />

                <input
                    type="hidden"
                    name={name}
                    value={editor.isEmpty ? '' : html}
                    readOnly
                />
            </div>
        );
    },
);

export default PostEditor;
