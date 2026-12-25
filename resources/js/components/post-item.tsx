import { Form, router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import PostController from '@/actions/App/Http/Controllers/PostController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import PostEditor from '@/components/post-editor';
import PostContent from '@/components/post-content';
import ConfirmDeletePostDialog from '@/components/confirm-delete-post-dialog';
import ImageCarousel from '@/components/image-carousel';
import MultiImagePicker from '@/components/multi-image-picker';
import type {
    Comment,
    Poll,
    PollOption,
    Post,
    PostReactionType,
} from '@/types';
import { ApiError, jsonFetch } from '@/lib/csrf-fetch';
import { MAX_POLL_OPTIONS, MIN_POLL_OPTIONS } from '@/lib/poll-options';
import { postImagesOf } from '@/lib/post-images';
import { useEffect, useRef, useState } from 'react';
import {
    EyeOff,
    Heart,
    HeartCrack,
    MapPin,
    MessageCircle,
    Plus,
    Share2,
    X,
} from 'lucide-react';
import echo from '@/echo';
import EmojiPicker from '@/components/emoji-picker';
import ReportUserButton from '@/components/report-user-button';
import LinkPreviewCard from '@/components/link-preview-card';
import YouTubeEmbed from '@/components/youtube-embed';
import { getYouTubeVideoId } from '@/lib/youtube';

type CommentWithReplies = Comment & { replies: CommentWithReplies[] };

function buildCommentTree(comments: Comment[]): CommentWithReplies[] {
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

function CommentNode({
    comment,
    postId,
    depth = 0,
    onReplyPosted,
}: {
    comment: CommentWithReplies;
    postId: number;
    depth?: number;
    onReplyPosted: (comment: Comment) => void;
}) {
    const { t } = useTranslation('posts');
    const { t: tCommon } = useTranslation('common');
    const [replying, setReplying] = useState(false);
    const [content, setContent] = useState('');
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | undefined>();
    const replyRef = useRef<HTMLTextAreaElement>(null);

    const insertReplyEmoji = (emoji: string) => {
        const el = replyRef.current;
        const start = el?.selectionStart ?? content.length;
        const end = el?.selectionEnd ?? content.length;

        const newValue = content.slice(0, start) + emoji + content.slice(end);
        setContent(newValue);

        requestAnimationFrame(() => {
            el?.focus();
            const pos = start + emoji.length;
            el?.setSelectionRange(pos, pos);
        });
    };

    const submitReply = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim()) return;

        setProcessing(true);
        setError(undefined);

        try {
            const created = await jsonFetch<Comment>(
                `/posts/${postId}/comments`,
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
                    {t('item.replyToMessage')}
                </button>
            </div>

            {replying && (
                <form
                    onSubmit={submitReply}
                    className="flex items-start gap-2 pt-1"
                >
                    <div className="w-full space-y-1">
                        <div className="flex items-center gap-2">
                            <EmojiPicker onSelect={insertReplyEmoji} />
                            <Textarea
                                ref={replyRef}
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder={t('item.replyPlaceholder', {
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

const REACTIONS: {
    type: PostReactionType;
    labelKey: string;
    icon: typeof Heart;
    activeClass: string;
}[] = [
    {
        type: 'like',
        labelKey: 'item.reactions.like',
        icon: Heart,
        activeClass:
            'border-red-300 bg-red-50 text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400',
    },
    {
        type: 'dislike',
        labelKey: 'item.reactions.dislike',
        icon: HeartCrack,
        activeClass:
            'border-slate-300 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
    },
    {
        type: 'share',
        labelKey: 'item.reactions.share',
        icon: Share2,
        activeClass:
            'border-green-300 bg-green-50 text-green-600 dark:border-green-900 dark:bg-green-950/40 dark:text-green-400',
    },
    {
        type: 'not_interested',
        labelKey: 'item.reactions.notInterested',
        icon: EyeOff,
        activeClass:
            'border-amber-300 bg-amber-50 text-amber-600 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400',
    },
];

function PollCard({
    poll,
    onVoted,
}: {
    poll: Poll;
    onVoted: (poll: Poll) => void;
}) {
    const { t } = useTranslation('posts');
    const [voting, setVoting] = useState(false);

    const vote = async (optionId: number) => {
        if (voting || poll.myOptionId === optionId) return;

        setVoting(true);

        try {
            const updated = await jsonFetch<Poll>(
                `/polls/${poll.id}/options/${optionId}/vote`,
                { method: 'POST' },
            );
            onVoted(updated);
        } catch {
            // Un vote raté : l'utilisateur peut simplement réessayer.
        } finally {
            setVoting(false);
        }
    };

    return (
        <div className="space-y-2">
            {poll.options.map((option) => {
                const percent =
                    poll.totalVotes > 0
                        ? Math.round((option.votes / poll.totalVotes) * 100)
                        : 0;
                const mine = poll.myOptionId === option.id;

                return (
                    <button
                        key={option.id}
                        type="button"
                        onClick={() => vote(option.id)}
                        disabled={voting}
                        className={`relative block w-full overflow-hidden rounded-lg border px-3 py-2 text-left text-sm transition-colors disabled:cursor-not-allowed ${
                            mine
                                ? 'border-primary'
                                : 'hover:bg-neutral-50 dark:hover:bg-neutral-900'
                        }`}
                    >
                        <div
                            className="bg-primary/10 absolute inset-y-0 left-0 transition-all"
                            style={{ width: `${percent}%` }}
                        />
                        <div className="relative flex items-center justify-between gap-2">
                            <span className={mine ? 'font-medium' : ''}>
                                {option.label}
                            </span>
                            <span className="text-muted-foreground shrink-0 tabular-nums">
                                {percent}%
                            </span>
                        </div>
                    </button>
                );
            })}

            <p className="text-muted-foreground text-xs">
                {t('item.poll.totalVotes', { count: poll.totalVotes })}
            </p>
        </div>
    );
}

export default function PostItem({
    post,
    isOwner,
}: {
    post: Post;
    isOwner: boolean;
}) {
    const { t } = useTranslation('posts');
    const { t: tCommon } = useTranslation('common');
    const [editing, setEditing] = useState(false);
    const images = postImagesOf(post);
    const [keptImages, setKeptImages] = useState<string[]>(images);
    const [newImages, setNewImages] = useState<File[]>([]);
    const [deleting, setDeleting] = useState(false);

    const stopEditing = () => {
        setEditing(false);
        setNewImages([]);
    };

    const destroy = () => {
        router.delete(PostController.destroy.url({ post: post.id }), {
            preserveScroll: true,
            onStart: () => setDeleting(true),
            onFinish: () => setDeleting(false),
        });
    };

    const [liveComments, setLiveComments] = useState<Comment[]>(
        post.comments ?? [],
    );
    const [liveCounts, setLiveCounts] = useState<
        Record<PostReactionType, number>
    >(
        post.reactions?.counts ?? {
            like: 0,
            dislike: 0,
            share: 0,
            not_interested: 0,
        },
    );
    const [liveMine, setLiveMine] = useState<PostReactionType[]>(
        post.reactions?.mine ?? [],
    );
    const [livePoll, setLivePoll] = useState<Poll | null>(post.poll ?? null);
    const [pollOptions, setPollOptions] = useState<string[]>(
        livePoll?.options.map((option) => option.label) ?? ['', ''],
    );

    // Après un rechargement Inertia (ex. sauvegarde d'une édition), `post`
    // reçoit de nouvelles données du serveur alors que `livePoll` ne
    // change plus tout seul (initialisé une seule fois par useState) :
    // on le resynchronise explicitement.
    useEffect(() => {
        setLivePoll(post.poll ?? null);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [post.poll]);

    const startEditing = () => {
        setPollOptions(
            livePoll?.options.map((option) => option.label) ?? ['', ''],
        );
        setKeptImages(images);
        setNewImages([]);
        setEditing(true);
    };

    const addPollOption = () => {
        setPollOptions((options) =>
            options.length < MAX_POLL_OPTIONS ? [...options, ''] : options,
        );
    };

    const removePollOption = (index: number) => {
        setPollOptions((options) =>
            options.length > MIN_POLL_OPTIONS
                ? options.filter((_, i) => i !== index)
                : options,
        );
    };

    const updatePollOption = (index: number, value: string) => {
        setPollOptions((options) =>
            options.map((option, i) => (i === index ? value : option)),
        );
    };

    const addComment = (comment: Comment) => {
        setLiveComments((prev) =>
            prev.some((c) => c.id === comment.id) ? prev : [...prev, comment],
        );
    };

    useEffect(() => {
        const channel = echo.channel(`post.${post.id}`);

        channel.listen('.CommentPosted', (e: { comment: Comment }) =>
            addComment(e.comment),
        );

        channel.listen(
            '.PostReactionUpdated',
            (e: { counts: Record<PostReactionType, number> }) => {
                setLiveCounts(e.counts);
            },
        );

        channel.listen(
            '.PollVoteUpdated',
            (e: {
                pollId: number;
                options: PollOption[];
                totalVotes: number;
            }) => {
                setLivePoll((prev) =>
                    prev && prev.id === e.pollId
                        ? {
                              ...prev,
                              options: e.options,
                              totalVotes: e.totalVotes,
                          }
                        : prev,
                );
            },
        );

        return () => {
            echo.leaveChannel(`post.${post.id}`);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [post.id]);

    const [commentContent, setCommentContent] = useState('');
    const [commentProcessing, setCommentProcessing] = useState(false);
    const [commentError, setCommentError] = useState<string | undefined>();
    const commentRef = useRef<HTMLTextAreaElement>(null);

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
            const comment = await jsonFetch<Comment>(
                `/posts/${post.id}/comments`,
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

    const toggleReaction = async (type: PostReactionType) => {
        try {
            const summary = await jsonFetch<{
                counts: Record<PostReactionType, number>;
                mine: PostReactionType[];
            }>(`/posts/${post.id}/react/${type}`, { method: 'POST' });
            setLiveCounts(summary.counts);
            setLiveMine(summary.mine);
        } catch {
            // Un simple clic de réaction ratée : l'utilisateur peut réessayer.
        }
    };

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
                        {post.user.username && (
                            <span className="text-muted-foreground ml-1 text-sm">
                                @{post.user.username}
                            </span>
                        )}
                    </span>
                    {post.user.city && (
                        <span className="text-muted-foreground flex shrink-0 items-center gap-1 text-sm">
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            {post.user.city}
                        </span>
                    )}
                </div>

                {isOwner && !editing && (
                    <div className="flex shrink-0 gap-2 self-end sm:self-auto">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={startEditing}
                        >
                            {tCommon('actions.edit')}
                        </Button>

                        <ConfirmDeletePostDialog
                            onConfirm={destroy}
                            processing={deleting}
                            trigger={
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    disabled={deleting}
                                >
                                    {tCommon('actions.delete')}
                                </Button>
                            }
                        />
                    </div>
                )}

                {!isOwner && (
                    <div className="shrink-0 self-end sm:self-auto">
                        <ReportUserButton userId={post.user.id} />
                    </div>
                )}
            </div>

            {editing ? (
                <Form
                    {...PostController.update.form({ post: post.id })}
                    options={{ preserveScroll: true }}
                    encType="multipart/form-data"
                    className="space-y-3"
                    onSuccess={stopEditing}
                >
                    {({ processing, errors }) => (
                        <>
                            <PostEditor
                                name="content"
                                initialContent={post.content ?? ''}
                            />
                            <InputError message={errors.content} />

                            {livePoll ? (
                                <div className="space-y-2 rounded-lg border p-3">
                                    {pollOptions.map((option, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center gap-2"
                                        >
                                            <Input
                                                name="poll[options][]"
                                                value={option}
                                                onChange={(e) =>
                                                    updatePollOption(
                                                        index,
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder={t(
                                                    'form.poll.optionPlaceholder',
                                                    { number: index + 1 },
                                                )}
                                                maxLength={100}
                                                className="w-full"
                                            />
                                            {pollOptions.length >
                                                MIN_POLL_OPTIONS && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removePollOption(index)
                                                    }
                                                    title={t(
                                                        'form.poll.remove',
                                                    )}
                                                    className="text-muted-foreground hover:text-foreground shrink-0"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            )}
                                        </div>
                                    ))}

                                    <InputError
                                        message={
                                            (errors as Record<string, string>)[
                                                'poll.options'
                                            ]
                                        }
                                    />

                                    {pollOptions.length < MAX_POLL_OPTIONS && (
                                        <button
                                            type="button"
                                            onClick={addPollOption}
                                            className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-xs font-medium"
                                        >
                                            <Plus className="h-3.5 w-3.5" />
                                            {t('form.poll.addOption')}
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <>
                                    <input
                                        type="hidden"
                                        name="sync_images"
                                        value="1"
                                    />
                                    <MultiImagePicker
                                        name="images[]"
                                        files={newImages}
                                        onFilesChange={setNewImages}
                                        existing={keptImages}
                                        onExistingChange={setKeptImages}
                                        existingName="existing_images[]"
                                    />
                                    <InputError
                                        message={
                                            errors.images ??
                                            errors.image ??
                                            Object.entries(errors).find(
                                                ([key]) =>
                                                    key.startsWith('images.'),
                                            )?.[1]
                                        }
                                    />
                                </>
                            )}

                            <div className="flex justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={stopEditing}
                                >
                                    {tCommon('actions.cancel')}
                                </Button>
                                <Button type="submit" disabled={processing}>
                                    {tCommon('actions.save')}
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            ) : (
                <>
                    {post.content && <PostContent html={post.content} />}

                    {livePoll && (
                        <PollCard poll={livePoll} onVoted={setLivePoll} />
                    )}

                    {images.length > 0 && (
                        <ImageCarousel
                            images={images.map((path) => `/storage/${path}`)}
                            alt={t('item.postImageAlt')}
                            fullscreenAlt={t('item.postImageFullscreenAlt')}
                        />
                    )}

                    {post.link_url &&
                        images.length === 0 &&
                        (() => {
                            const youtubeId = getYouTubeVideoId(post.link_url);

                            return youtubeId ? (
                                <YouTubeEmbed videoId={youtubeId} />
                            ) : (
                                <LinkPreviewCard
                                    url={post.link_url}
                                    title={post.link_title}
                                    description={post.link_description}
                                    image={post.link_image}
                                />
                            );
                        })()}
                </>
            )}

            {/* Réactions */}
            <div className="flex flex-wrap items-center gap-1 border-t pt-3">
                {REACTIONS.map(
                    ({ type, labelKey, icon: Icon, activeClass }) => {
                        const label = t(labelKey);
                        const count = liveCounts[type] ?? 0;
                        const active = liveMine.includes(type);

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

            {/* Commentaires */}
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
                                placeholder={t('item.commentPlaceholder')}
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
