import { Smile } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

const EMOJIS = [
    '😀',
    '😂',
    '🤣',
    '😊',
    '😍',
    '😘',
    '😎',
    '🤩',
    '🥳',
    '😇',
    '🙂',
    '😉',
    '😢',
    '😭',
    '😡',
    '😱',
    '🤔',
    '🙄',
    '😴',
    '🤗',
    '👍',
    '👎',
    '👏',
    '🙌',
    '🤝',
    '💪',
    '🙏',
    '✌️',
    '👌',
    '🤞',
    '❤️',
    '🧡',
    '💛',
    '💚',
    '💙',
    '💜',
    '🖤',
    '💔',
    '💕',
    '💯',
    '🔥',
    '⭐',
    '🎉',
    '🎂',
    '☕',
    '🍕',
    '🍺',
    '🌞',
    '🌧️',
    '❄️',
];

export default function EmojiPicker({
    onSelect,
}: {
    onSelect: (emoji: string) => void;
}) {
    const { t } = useTranslation('common');
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;

        const onClickOutside = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', onClickOutside);
        return () => document.removeEventListener('mousedown', onClickOutside);
    }, [open]);

    return (
        <div className="relative inline-block" ref={ref}>
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                title={t('emojiPicker.addEmoji')}
                className="text-muted-foreground hover:text-foreground rounded-lg p-2 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900"
            >
                <Smile className="h-5 w-5" />
            </button>

            {open && (
                <div className="border-sidebar-border/70 dark:border-sidebar-border absolute bottom-full left-0 z-20 mb-2 grid w-80 grid-cols-12 gap-1 rounded-xl border bg-white p-2 shadow-lg dark:bg-neutral-900">
                    {EMOJIS.map((emoji) => (
                        <button
                            key={emoji}
                            type="button"
                            onClick={() => {
                                onSelect(emoji);
                                setOpen(false);
                            }}
                            className="rounded-lg p-1.5 text-lg transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        >
                            {emoji}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
