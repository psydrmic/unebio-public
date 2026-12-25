import { router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import InputError from '@/components/input-error';
import LinkPreviewCard from '@/components/link-preview-card';
import ConfirmDeletePostDialog from '@/components/confirm-delete-post-dialog';
import ImageCarousel from '@/components/image-carousel';
import { postImagesOf } from '@/lib/post-images';
import EmojiPicker from '@/components/emoji-picker';
import { ApiError, jsonFetch } from '@/lib/csrf-fetch';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    EyeOff,
    Heart,
    HeartCrack,
    MessageCircle,
    Share2,
    Trash2,
} from 'lucide-react';

export type GroupCommentItem = {
    id: number;
    content: string;
    parent_id: number | null;
    user: { id: number; name: string; username: string };
};

export type GroupPostReactionType =
    | 'like'
    | 'dislike'
    | 'share'
    | 'not_interested';

export type GroupPostItemData = {
    id: number;
    content: string | null;
    image: string | null;
    images?: string[] | null;
    link_url: string | null;
    link_title: string | null;
    link_description: string | null;
    link_image: string | null;
    created_at: string;
    comments?: GroupCommentItem[];
    reactions?: {
        counts: Record<GroupPostReactionType, number>;
        mine: GroupPostReactionType[];
    };
    user: {
        id: number;
        name: string;
        username: string;
        avatar: string | null;
    };
};

type CommentWithReplies = GroupCommentItem & { replies: CommentWithReplies[] };

function buildCommentTree(comments: GroupCommentItem[]): CommentWithReplies[] {
    const nodes = new Map<number, CommentWithReplies>();
    comments.forEach((c) => nodes.set(c.id, { ...c, replies: [] }));

    const roots: CommentWithReplies[] = [];

    comments.forEach((c) => {
        const node = nodes.get(c.id)!;
        const parent = c.parent_id ? nodes.get(c.parent_id) : undefined;

        if (parent) {
            parent.replies.push(node);
        } else {
            roots.push(node);
        }
    });

    return roots;
}

const REACTIONS: {
    type: GroupPostReactionType;
    labelKey: string;
    icon: typeof Heart;
    activeClass: string;
}[] = [
    {
        type: 'like',
        labelKey: 'post.reactions.like',
        icon: Heart,
        activeClass:
            'border-red-300 bg-red-50 text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400',
    },
    {
        type: 'dislike',
        labelKey: 'post.reactions.dislike',
        icon: HeartCrack,
        activeClass:
            'border-slate-300 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
    },
    {
        type: 'share',
        labelKey: 'post.reactions.share',
        icon: Share2,
        activeClass:
            'border-green-300 bg-green-50 text-green-600 dark:border-green-900 dark:bg-green-950/40 dark:text-green-400',
    },
    {
        type: 'not_interested',
        labelKey: 'post.reactions.notInterested',
        icon: EyeOff,
        activeClass:
            'border-amber-300 bg-amber-50 text-amber-600 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400',
    },
];

function CommentNode({
    comment,
    postId,
    depth = 0,
    onReplyPosted,
}: {
    comment: CommentWithReplies;
    postId: number;
    depth?: number;
    onReplyPosted: (comment: GroupCommentItem) => void;
}) {
    const { t } = useTranslation('groups');
    const { t: tCommon } = useTranslation('common');
    const [replying, setReplying] = useState(false);
    const [content, setContent] = useState('');
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | undefined>();

    const submitReply = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim()) return;

        setProcessing(true);
        setError(undefined);

        try {
            const created = await jsonFetch<GroupCommentItem>(
                `/group-posts/${postId}/comments`,
                {
                    method: 'POST',
                    body: JSON.stringify({
                        content,
                        parent_id: comment.id,
                    }),
                },
            );
            onReplyPosted(created);
            setContent('');
            setReplying(false);
        } catch (err) {
            setError(
                err instanceof ApiError
                    ? err.body?.errors?.content?.[0]
                    : undefined,
            );
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div style={{ marginLeft: depth * 20 }} className="space-y-1.5">
            <div className="space-y-1.5 rounded-lg border p-2.5">
                <div className="text-sm">
                    <span className="font-medium">{comment.user.name}</span>{' '}
                    <span>{comment.content}</span>
                </div>

                <button
                    type="button"
                    onClick={() => setReplying((r) => !r)}
                    className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-xs font-medium"
                >
                    <MessageCircle className="h-3 w-3" />
                    {t('post.reply')}
                </button>
            </div>

            {replying && (
                <form
                    onSubmit={submitReply}
                    className="flex items-start gap-2 pt-1"
                >
                    <div className="w-full space-y-1">
                        <div className="flex items-center gap-2">
                            <Textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder={t('post.replyPlaceholder', {
                                    name: comment.user.name,
                                })}
                                rows={1}
                                className="w-full"
                                autoFocus
                            />
                            <Button
                                type="submit"
                                size="sm"
                                disabled={processing || !content.trim()}
                            >
                                {tCommon('actions.send')}
                            </Button>
                        </div>
                        <InputError message={error} />
                    </div>
                </form>
            )}

            {comment.replies.length > 0 && (
                <div className="space-y-1.5 pt-1">
                    {comment.replies.map((reply) => (
                        <CommentNode
                            key={reply.id}
                            comment={reply}
                            postId={postId}
                            depth={depth + 1}
                            onReplyPosted={onReplyPosted}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default function GroupPostItem({
    post,
    canDelete,
}: {
    post: GroupPostItemData;
    canDelete: boolean;
}) {
    const { t } = useTranslation('groups');
    const { t: tCommon } = useTranslation('common');
    const commentRef = useRef<HTMLTextAreaElement>(null);

    const [liveComments, setLiveComments] = useState<GroupCommentItem[]>(
        post.comments ?? [],
    );
    const [liveCounts, setLiveCounts] = useState<
        Record<GroupPostReactionType, number>
    >(
        post.reactions?.counts ?? {
            like: 0,
            dislike: 0,
            share: 0,
            not_interested: 0,
        },
    );
    const [liveMine, setLiveMine] = useState<GroupPostReactionType[]>(
        post.reactions?.mine ?? [],
    );

    const addComment = (comment: GroupCommentItem) => {
        setLiveComments((prev) =>
            prev.some((c) => c.id === comment.id) ? prev : [...prev, comment],
        );
    };

    const [commentContent, setCommentContent] = useState('');
    const [commentProcessing, setCommentProcessing] = useState(false);
    const [commentError, setCommentError] = useState<string | undefined>();

    const insertCommentEmoji = (emoji: string) => {
        const el = commentRef.current;
        const start = el?.selectionStart ?? commentContent.length;
        const end = el?.selectionEnd ?? commentContent.length;

        const newValue =
            commentContent.slice(0, start) + emoji + commentContent.slice(end);
        setCommentContent(newValue);

        requestAnimationFrame(() => {
            el?.focus();
            const pos = start + emoji.length;
            el?.setSelectionRange(pos, pos);
        });
    };

    const submitComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!commentContent.trim()) return;

        setCommentProcessing(true);
        setCommentError(undefined);

        try {
            const comment = await jsonFetch<GroupCommentItem>(
                `/group-posts/${post.id}/comments`,
                {
                    method: 'POST',
                    body: JSON.stringify({ content: commentContent }),
                },
            );
            addComment(comment);
            setCommentContent('');
        } catch (err) {
            setCommentError(
                err instanceof ApiError
                    ? err.body?.errors?.content?.[0]
                    : undefined,
            );
        } finally {
            setCommentProcessing(false);
        }
    };

    const toggleReaction = async (type: GroupPostReactionType) => {
        try {
            const summary = await jsonFetch<{
                counts: Record<GroupPostReactionType, number>;
                mine: GroupPostReactionType[];
            }>(`/group-posts/${post.id}/react/${type}`, { method: 'POST' });
            setLiveCounts(summary.counts);
            setLiveMine(summary.mine);
        } catch {
            // Un simple clic de réaction ratée : l'utilisateur peut réessayer.
        }
    };

    const [deleting, setDeleting] = useState(false);
    const images = postImagesOf(post);

    const destroy = () => {
        router.delete(`/group-posts/${post.id}`, {
            preserveScroll: true,
            onStart: () => setDeleting(true),
            onFinish: () => setDeleting(false),
        });
    };

    const counts = liveCounts;
    const mine = liveMine;

    return (
        <div className="bg-card text-card-foreground min-w-0 space-y-2 rounded-xl border p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-2">
                    {post.user.avatar && (
                        <img
                            src={`/storage/${post.user.avatar}`}
                            alt={post.user.name}
                            className="h-8 w-8 shrink-0 rounded-full object-cover"
                        />
                    )}
                    <span className="min-w-0 truncate font-medium">
                        {post.user.name}
                        <span className="text-muted-foreground ml-1 text-sm">
                            @{post.user.username}
                        </span>
                    </span>
                </div>

                {canDelete && (
                    <ConfirmDeletePostDialog
                        onConfirm={destroy}
                        processing={deleting}
                        trigger={
                            <button
                                type="button"
                                disabled={deleting}
                                title={tCommon('actions.delete')}
                                className="text-muted-foreground self-end rounded p-1 transition-colors hover:text-red-600 sm:self-auto"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        }
                    />
                )}
            </div>

            {post.content && (
                <p className="whitespace-pre-wrap">{post.content}</p>
            )}

            {images.length > 0 && (
                <ImageCarousel
                    images={images.map((path) => `/storage/${path}`)}
                    alt={t('post.postImageAlt')}
                    fullscreenAlt={t('post.postImageAlt')}
                />
            )}

            {post.link_url && images.length === 0 && (
                <LinkPreviewCard
                    url={post.link_url}
                    title={post.link_title}
                    description={post.link_description}
                    image={post.link_image}
                />
            )}

            <div className="flex flex-wrap items-center gap-1 border-t pt-3">
                {REACTIONS.map(
                    ({ type, labelKey, icon: Icon, activeClass }) => {
                        const label = t(labelKey);
                        const count = counts[type] ?? 0;
                        const active = mine.includes(type);

                        return (
                            <button
                                key={type}
                                type="button"
                                onClick={() => toggleReaction(type)}
                                title={label}
                                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-900 ${
                                    active
                                        ? activeClass
                                        : 'text-muted-foreground'
                                }`}
                            >
                                <Icon className="h-3.5 w-3.5" />
                                {label}
                                {count > 0 && (
                                    <span className="tabular-nums">
                                        {count}
                                    </span>
                                )}
                            </button>
                        );
                    },
                )}
            </div>

            <div className="space-y-3 border-t pt-3">
                {buildCommentTree(liveComments).map((comment) => (
                    <CommentNode
                        key={comment.id}
                        comment={comment}
                        postId={post.id}
                        onReplyPosted={addComment}
                    />
                ))}

                <form
                    onSubmit={submitComment}
                    className="flex items-start gap-2 pt-1"
                >
                    <div className="w-full space-y-1">
                        <div className="flex items-center gap-2">
                            <EmojiPicker onSelect={insertCommentEmoji} />
                            <Textarea
                                ref={commentRef}
                                value={commentContent}
                                onChange={(e) =>
                                    setCommentContent(e.target.value)
                                }
                                placeholder={t('post.commentPlaceholder')}
                                rows={1}
                                className="w-full"
                            />
                            <Button
                                type="submit"
                                size="sm"
                                disabled={
                                    commentProcessing || !commentContent.trim()
                                }
                            >
                                {tCommon('actions.send')}
                            </Button>
                        </div>
                        <InputError message={commentError} />
                    </div>
                </form>
            </div>
        </div>
    );
}
