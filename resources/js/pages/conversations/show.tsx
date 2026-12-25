import { useEffect, useRef, useState } from 'react';
import { Head, Link, useForm, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ChevronDown,
    MessageCircleOff,
    MessageCircleHeart,
    Send,
    Image as ImageIcon,
    Zap,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';
import echo from '@/echo';
import EmojiPicker from '@/components/emoji-picker';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type OtherUser = {
    id: number;
    name: string;
    username: string;
    avatarUrl: string | null;
};

type MessageItem = {
    id: number;
    content: string;
    isMine: boolean;
    createdAt: string;
};

type ConversationShowProps = {
    conversation: {
        id: number;
        status: 'active' | 'undesirable';
        myAvatarUrl: string | null;
        backgroundImageUrl: string | null;
        otherUser: OtherUser | null;
        messages: MessageItem[];
    };
};

export default function ConversationShow({
    conversation,
}: ConversationShowProps) {
    const { t } = useTranslation('conversations');
    const { auth } = usePage().props as { auth: { user: { id: number } } };

    const QUICK_REPLIES = t('show.quickReplies', {
        returnObjects: true,
    }) as string[];

    const { data, setData, post, processing, reset } = useForm({
        content: '',
    });

    const [messages, setMessages] = useState(conversation.messages);
    const [otherTyping, setOtherTyping] = useState('');

    const messagesContainerRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        const el = messagesContainerRef.current;
        if (el) el.scrollTop = el.scrollHeight;
    };

    useEffect(() => {
        setMessages(conversation.messages);
    }, [conversation.id, conversation.messages]);

    useEffect(() => {
        scrollToBottom();
    }, [messages.length]);

    // Le clavier virtuel mobile redimensionne le viewport visuel sans
    // déclencher de rendu React : sans ce listener, la conversation reste
    // ancrée à son ancienne position de scroll et semble se superposer
    // aux contrôles du haut une fois le clavier ouvert/fermé.
    useEffect(() => {
        const viewport = window.visualViewport;
        if (!viewport) return;

        viewport.addEventListener('resize', scrollToBottom);
        return () => viewport.removeEventListener('resize', scrollToBottom);
    }, []);

    useEffect(() => {
        const channel = echo.private(`conversation.${conversation.id}`);

        channel.listenForWhisper('typing', (e: { content: string }) => {
            setOtherTyping(e.content);
        });

        channel.listen(
            '.MessageSent',
            (e: {
                id: number;
                content: string;
                authorId: number;
                createdAt: string;
            }) => {
                setOtherTyping('');
                setMessages((prev) =>
                    prev.some((m) => m.id === e.id)
                        ? prev
                        : [
                              ...prev,
                              {
                                  id: e.id,
                                  content: e.content,
                                  isMine: e.authorId === auth.user.id,
                                  createdAt: e.createdAt,
                              },
                          ],
                );
            },
        );

        return () => {
            echo.leave(`conversation.${conversation.id}`);
        };
    }, [conversation.id, auth.user.id]);

    const handleContentChange = (value: string) => {
        setData('content', value);
        echo.private(`conversation.${conversation.id}`).whisper('typing', {
            content: value,
        });
    };

    const sendQuickReply = (text: string) => {
        router.post(
            `/conversations/${conversation.id}/messages`,
            { content: text },
            {
                preserveScroll: true,
                onSuccess: () => {
                    echo.private(`conversation.${conversation.id}`).whisper(
                        'typing',
                        { content: '' },
                    );
                },
            },
        );
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.content.trim()) return;

        post(`/conversations/${conversation.id}/messages`, {
            preserveScroll: true,
            onSuccess: () => {
                reset('content');
                echo.private(`conversation.${conversation.id}`).whisper(
                    'typing',
                    { content: '' },
                );
            },
        });
    };

    const toggleStatus = () => {
        router.post(
            `/conversations/${conversation.id}/toggle-status`,
            {},
            { preserveScroll: true },
        );
    };

    const backgroundInputRef = useRef<HTMLInputElement>(null);
    const contentInputRef = useRef<HTMLInputElement>(null);

    const insertEmoji = (emoji: string) => {
        const el = contentInputRef.current;
        const start = el?.selectionStart ?? data.content.length;
        const end = el?.selectionEnd ?? data.content.length;

        const newValue =
            data.content.slice(0, start) + emoji + data.content.slice(end);
        handleContentChange(newValue);

        requestAnimationFrame(() => {
            el?.focus();
            const pos = start + emoji.length;
            el?.setSelectionRange(pos, pos);
        });
    };

    const onBackgroundChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        router.post(
            `/conversations/${conversation.id}/background`,
            { background_image: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => {
                    if (backgroundInputRef.current) {
                        backgroundInputRef.current.value = '';
                    }
                },
            },
        );
    };

    const isUndesirable = conversation.status === 'undesirable';

    return (
        <>
            <Head
                title={
                    conversation.otherUser
                        ? t('show.headTitle', {
                              name: conversation.otherUser.name,
                          })
                        : t('show.headTitleFallback')
                }
            />
            <div className="flex h-full min-h-0 flex-1 flex-col">
                <div className="border-sidebar-border/70 dark:border-sidebar-border flex items-center justify-between gap-3 border-b p-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <Link
                            href="/conversations"
                            className="text-muted-foreground hover:text-foreground shrink-0"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Link>

                        {conversation.otherUser?.avatarUrl ? (
                            <img
                                src={conversation.otherUser.avatarUrl}
                                alt={conversation.otherUser.name}
                                className="h-10 w-10 shrink-0 rounded-full object-cover"
                            />
                        ) : (
                            <div className="bg-muted h-10 w-10 shrink-0 rounded-full" />
                        )}

                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                                {conversation.otherUser?.name ??
                                    t('show.defaultUser')}
                            </p>
                            <p className="text-muted-foreground truncate text-xs">
                                @{conversation.otherUser?.username ?? ''}
                            </p>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        <button
                            onClick={() => backgroundInputRef.current?.click()}
                            title={t('show.changeBackgroundTitle')}
                            className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors sm:px-3"
                        >
                            <ImageIcon className="h-3.5 w-3.5 shrink-0" />
                            <span className="hidden sm:inline">
                                {t('show.changeBackground')}
                            </span>
                        </button>
                        <input
                            ref={backgroundInputRef}
                            type="file"
                            accept="image/*"
                            onChange={onBackgroundChange}
                            className="hidden"
                        />

                        <button
                            onClick={toggleStatus}
                            title={
                                isUndesirable
                                    ? t('show.restore')
                                    : t('show.markUndesirable')
                            }
                            className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors sm:px-3"
                        >
                            {isUndesirable ? (
                                <>
                                    <MessageCircleHeart className="h-3.5 w-3.5 shrink-0" />
                                    <span className="hidden sm:inline">
                                        {t('show.restore')}
                                    </span>
                                </>
                            ) : (
                                <>
                                    <MessageCircleOff className="h-3.5 w-3.5 shrink-0" />
                                    <span className="hidden sm:inline">
                                        {t('show.markUndesirable')}
                                    </span>
                                </>
                            )}
                        </button>
                    </div>
                </div>

                <div
                    ref={messagesContainerRef}
                    className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-cover bg-center p-4"
                    style={
                        conversation.backgroundImageUrl
                            ? {
                                  backgroundImage: `linear-gradient(rgba(255,255,255,0.2), rgba(255,255,255,0.2)), url(${conversation.backgroundImageUrl})`,
                              }
                            : undefined
                    }
                >
                    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-3">
                        {messages.length === 0 && (
                            <p className="text-muted-foreground text-center text-sm">
                                {t('show.emptyMessages')}
                            </p>
                        )}

                        {messages.map((message) => {
                            const avatarSrc = message.isMine
                                ? conversation.myAvatarUrl
                                : conversation.otherUser?.avatarUrl;

                            const avatar = avatarSrc ? (
                                <img
                                    src={avatarSrc}
                                    alt=""
                                    className="h-16 w-16 shrink-0 rounded-full object-cover"
                                />
                            ) : (
                                <div className="bg-muted h-16 w-16 shrink-0 rounded-full" />
                            );

                            const bubble = (
                                <div
                                    className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                                        message.isMine
                                            ? 'bg-primary text-primary-foreground'
                                            : 'bg-muted'
                                    }`}
                                >
                                    <p className="break-words whitespace-pre-wrap">
                                        {message.content}
                                    </p>
                                    <p
                                        className={`mt-1 text-[10px] ${
                                            message.isMine
                                                ? 'text-primary-foreground/70'
                                                : 'text-muted-foreground'
                                        }`}
                                    >
                                        {message.createdAt}
                                    </p>
                                </div>
                            );

                            return (
                                <div
                                    key={message.id}
                                    className={`flex items-end gap-2 ${
                                        message.isMine
                                            ? 'justify-end'
                                            : 'justify-start'
                                    }`}
                                >
                                    {message.isMine ? (
                                        <>
                                            {bubble}
                                            {avatar}
                                        </>
                                    ) : (
                                        <>
                                            {avatar}
                                            {bubble}
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="border-sidebar-border/70 dark:border-sidebar-border border-t px-4 py-1.5">
                    <div className="mx-auto w-full max-w-2xl">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium transition-colors"
                                >
                                    <Zap className="h-3.5 w-3.5" />
                                    {t('show.quickRepliesLabel')}
                                    <ChevronDown className="h-3 w-3" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="start"
                                className="max-h-64 w-64 overflow-y-auto"
                            >
                                {QUICK_REPLIES.map((text) => (
                                    <DropdownMenuItem
                                        key={text}
                                        onSelect={() => sendQuickReply(text)}
                                        className="whitespace-normal"
                                    >
                                        {text}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                {otherTyping.trim() !== '' && (
                    <div className="border-sidebar-border/70 dark:border-sidebar-border border-t px-4 py-2">
                        <div className="mx-auto w-full max-w-2xl">
                            <p className="text-muted-foreground text-xs">
                                <span className="font-medium">
                                    {conversation.otherUser?.name ??
                                        t('show.someone')}
                                </span>{' '}
                                {t('show.typingLabel')}{' '}
                                <span className="italic">{otherTyping}</span>
                            </p>
                        </div>
                    </div>
                )}

                <form
                    onSubmit={submit}
                    className="border-sidebar-border/70 dark:border-sidebar-border border-t p-3"
                >
                    <div className="mx-auto flex w-full max-w-2xl items-center gap-2">
                        <EmojiPicker onSelect={insertEmoji} />

                        <input
                            ref={contentInputRef}
                            type="text"
                            value={data.content}
                            onChange={(e) =>
                                handleContentChange(e.target.value)
                            }
                            placeholder={t('show.messagePlaceholder')}
                            className="border-sidebar-border/70 dark:border-sidebar-border flex-1 rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                        />
                        <button
                            type="submit"
                            disabled={processing || !data.content.trim()}
                            className="bg-primary text-primary-foreground rounded-lg p-2 disabled:opacity-50"
                        >
                            <Send className="h-4 w-4" />
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}

ConversationShow.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('conversations:title'),
            href: '/conversations',
        },
    ],
    // La page occupe déjà toute la hauteur disponible (header + messages +
    // formulaire) ; le padding-bottom par défaut du layout laisse un vide
    // inutile sous le champ de saisie sur mobile.
    contentClassName: 'pb-0',
});
