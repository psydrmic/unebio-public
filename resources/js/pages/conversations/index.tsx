import { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { MessageCircleOff, MessageCircleHeart, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';

type OtherUser = {
    id: number;
    name: string;
    username: string;
    avatarUrl: string | null;
    isSingle: boolean | null;
};

type LastMessage = {
    content: string;
    isMine: boolean;
    createdAt: string;
};

type ConversationListItem = {
    id: number;
    status: 'active' | 'undesirable';
    isUnread: boolean;
    otherUser: OtherUser | null;
    lastMessage: LastMessage | null;
    updatedAt: string;
};

type ConversationsIndexProps = {
    conversations: ConversationListItem[];
};

export default function ConversationsIndex({
    conversations,
}: ConversationsIndexProps) {
    const { t } = useTranslation('conversations');
    const [tab, setTab] = useState<'active' | 'undesirable'>('active');

    const activeConversations = useMemo(
        () => conversations.filter((c) => c.status === 'active'),
        [conversations],
    );
    const undesirableConversations = useMemo(
        () => conversations.filter((c) => c.status === 'undesirable'),
        [conversations],
    );

    const visible =
        tab === 'active' ? activeConversations : undesirableConversations;

    const toggleStatus = (id: number) => {
        router.post(
            `/conversations/${id}/toggle-status`,
            {},
            { preserveScroll: true },
        );
    };

    return (
        <>
            <Head title={t('title')} />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div>
                    <h1 className="text-2xl font-semibold">{t('title')}</h1>
                    <p className="text-muted-foreground text-sm">
                        {t('subtitle')}
                    </p>
                </div>

                <div className="border-sidebar-border/70 dark:border-sidebar-border flex w-fit rounded-lg border p-1 text-sm">
                    <button
                        onClick={() => setTab('active')}
                        className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                            tab === 'active'
                                ? 'bg-primary text-primary-foreground'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        {t('tabs.active', {
                            count: activeConversations.length,
                        })}
                    </button>
                    <button
                        onClick={() => setTab('undesirable')}
                        className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                            tab === 'undesirable'
                                ? 'bg-primary text-primary-foreground'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        {t('tabs.undesirable', {
                            count: undesirableConversations.length,
                        })}
                    </button>
                </div>

                <div className="border-sidebar-border/70 dark:border-sidebar-border divide-sidebar-border/70 dark:divide-sidebar-border divide-y rounded-xl border">
                    {visible.length === 0 && (
                        <p className="text-muted-foreground p-4 text-sm">
                            {tab === 'active'
                                ? t('empty.active')
                                : t('empty.undesirable')}
                        </p>
                    )}

                    {visible.map((conversation) => (
                        <div
                            key={conversation.id}
                            className={`flex flex-col gap-3 px-4 py-3 transition-colors hover:bg-neutral-50 sm:flex-row sm:items-center dark:hover:bg-neutral-900 ${
                                conversation.isUnread
                                    ? 'bg-green-50 dark:bg-green-950/30'
                                    : ''
                            }`}
                        >
                            <Link
                                href={`/conversations/${conversation.id}`}
                                className="flex min-w-0 flex-1 items-center gap-4"
                            >
                                <div className="flex shrink-0 flex-col items-center gap-2">
                                    {conversation.otherUser?.avatarUrl ? (
                                        <img
                                            src={
                                                conversation.otherUser.avatarUrl
                                            }
                                            alt={conversation.otherUser.name}
                                            className="h-20 w-20 shrink-0 rounded-full object-cover sm:h-[120px] sm:w-[120px]"
                                        />
                                    ) : (
                                        <div className="bg-muted h-20 w-20 shrink-0 rounded-full sm:h-[120px] sm:w-[120px]" />
                                    )}
                                    {conversation.otherUser?.isSingle && (
                                        <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-white">
                                            {t('singleBadge')}
                                        </span>
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="truncate text-sm font-medium">
                                            {conversation.otherUser?.name ??
                                                t('defaultUser')}
                                        </p>
                                        <span className="text-muted-foreground shrink-0 text-xs">
                                            {conversation.lastMessage
                                                ?.createdAt ??
                                                conversation.updatedAt}
                                        </span>
                                    </div>
                                    <p className="text-muted-foreground truncate text-xs">
                                        {conversation.lastMessage
                                            ? `${conversation.lastMessage.isMine ? t('mine') : ''}${conversation.lastMessage.content}`
                                            : `@${conversation.otherUser?.username ?? ''}`}
                                    </p>
                                </div>
                            </Link>

                            <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
                                {conversation.otherUser?.username && (
                                    <Link
                                        href={`/bio/${conversation.otherUser.username}`}
                                        title={t('viewProfile.title')}
                                        className="flex shrink-0 items-center gap-1.5 rounded-lg border border-blue-600 px-3 py-2 text-xs font-medium whitespace-nowrap text-blue-600 transition-colors hover:bg-blue-50 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-blue-950/30"
                                    >
                                        <UserRound className="h-4 w-4" />
                                        {t('viewProfile.label')}
                                    </Link>
                                )}

                                <button
                                    onClick={() =>
                                        toggleStatus(conversation.id)
                                    }
                                    title={
                                        tab === 'active'
                                            ? t('toggle.titleWhenActive')
                                            : t('toggle.titleWhenUndesirable')
                                    }
                                    className="flex shrink-0 items-center gap-1.5 rounded-lg border border-blue-600 px-3 py-2 text-xs font-medium whitespace-nowrap text-blue-600 transition-colors hover:bg-blue-50 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-blue-950/30"
                                >
                                    {tab === 'active' ? (
                                        <>
                                            <MessageCircleOff className="h-4 w-4" />
                                            {t('toggle.forget')}
                                        </>
                                    ) : (
                                        <>
                                            <MessageCircleHeart className="h-4 w-4" />
                                            {t('toggle.restore')}
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}

ConversationsIndex.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('conversations:title'),
            href: '/conversations',
        },
    ],
});
