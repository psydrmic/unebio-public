import { Form, Head, router, usePage } from '@inertiajs/react';
import { ArrowLeft, BarChart3, Plus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import PostController from '@/actions/App/Http/Controllers/PostController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import PostEditor, { type PostEditorHandle } from '@/components/post-editor';
import PostItem from '@/components/post-item';
import MultiImagePicker from '@/components/multi-image-picker';
import EmojiPicker from '@/components/emoji-picker';
import InfiniteScrollSentinel from '@/components/infinite-scroll-sentinel';
import { useInfiniteFeed } from '@/hooks/use-infinite-feed';
import i18n from '@/lib/i18n';
import { MAX_POLL_OPTIONS, MIN_POLL_OPTIONS } from '@/lib/poll-options';
import type { Auth, FeedPage, Post } from '@/types';
import { useRef, useState } from 'react';

type PageProps = {
    auth: Auth;
    posts: FeedPage<Post>;
    sort: 'recent' | 'trending';
};

/**
 * Garde-fou : un post n'est considéré affichable que s'il a un id
 * et un auteur valide. Évite un crash complet de la page si une
 * donnée mal formée arrive un jour depuis le backend.
 */
function isValidPost(post: unknown): post is Post {
    return (
        !!post &&
        typeof post === 'object' &&
        'id' in post &&
        'user' in post &&
        !!(post as Post).user &&
        typeof (post as Post).user.id !== 'undefined'
    );
}

export default function PostsIndex() {
    const { t } = useTranslation('posts');
    const { t: tCommon } = useTranslation('common');
    const { auth, posts, sort } = usePage<PageProps>().props;
    const [images, setImages] = useState<File[]>([]);
    const [pollMode, setPollMode] = useState(false);
    const [pollOptions, setPollOptions] = useState<string[]>(['', '']);
    const postEditorRef = useRef<PostEditorHandle>(null);

    const resetComposerExtras = () => {
        setImages([]);
        setPollMode(false);
        setPollOptions(['', '']);
        postEditorRef.current?.clear();
    };

    // Passer du sondage à une publication normale (et inversement) ne
    // perd rien : le texte, les photos et les options du sondage sont
    // gardés en mémoire, seul le mode affiché (et donc envoyé) change.
    const togglePollMode = () => {
        setPollMode((mode) => !mode);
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

    const feedUrl = `/dashboard?sort=${sort}`;
    const { items, hasMore, isLoading, failed, loadMore } =
        useInfiniteFeed<Post>(feedUrl, posts, 5);

    const insertEmoji = (emoji: string) => {
        postEditorRef.current?.insertText(emoji);
    };

    const validPosts = items.filter(isValidPost);
    const skippedCount = items.length - validPosts.length;

    return (
        <>
            <Head title={t('title')} />

            <div className="mx-auto min-h-screen w-full max-w-3xl px-4 py-12">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-2xl font-semibold">{t('title')}</h1>

                    <div className="border-sidebar-border/70 dark:border-sidebar-border flex w-fit shrink-0 rounded-lg border p-1 text-sm">
                        <button
                            onClick={() =>
                                router.get(
                                    '/dashboard',
                                    { sort: 'recent' },
                                    {
                                        preserveState: true,
                                        preserveScroll: true,
                                    },
                                )
                            }
                            className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                                sort === 'recent'
                                    ? 'bg-primary text-primary-foreground'
                                    : 'text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            {t('sort.recent')}
                        </button>
                        <button
                            onClick={() =>
                                router.get(
                                    '/dashboard',
                                    { sort: 'trending' },
                                    {
                                        preserveState: true,
                                        preserveScroll: true,
                                    },
                                )
                            }
                            className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                                sort === 'trending'
                                    ? 'bg-primary text-primary-foreground'
                                    : 'text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            {t('sort.trending')}
                        </button>
                    </div>
                </div>

                <Form
                    {...PostController.store.form()}
                    options={{ preserveScroll: true }}
                    resetOnSuccess
                    onSuccess={resetComposerExtras}
                    encType="multipart/form-data"
                    className="bg-card text-card-foreground mb-4 space-y-3 rounded-xl border p-4"
                >
                    {({ processing, errors }) => (
                        <>
                            <PostEditor
                                ref={postEditorRef}
                                name="content"
                                placeholder={
                                    pollMode
                                        ? t('form.poll.questionPlaceholder')
                                        : t('form.placeholder')
                                }
                            />
                            <InputError message={errors.content} />

                            <div className="flex items-center gap-2">
                                <EmojiPicker onSelect={insertEmoji} />

                                <button
                                    type="button"
                                    onClick={togglePollMode}
                                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                                        pollMode
                                            ? 'border-primary text-primary'
                                            : 'text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    <BarChart3 className="h-3.5 w-3.5" />
                                    {t('form.poll.toggle')}
                                </button>
                            </div>

                            {pollMode ? (
                                <div className="space-y-2 rounded-lg border p-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="flex items-center gap-1.5 text-sm font-medium">
                                            <BarChart3 className="h-4 w-4" />
                                            {t('form.poll.title')}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setPollMode(false)}
                                            className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-xs font-medium"
                                        >
                                            <ArrowLeft className="h-3.5 w-3.5" />
                                            {t('form.poll.back')}
                                        </button>
                                    </div>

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
                                    <MultiImagePicker
                                        name="images[]"
                                        files={images}
                                        onFilesChange={setImages}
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

                            <div className="flex justify-end">
                                <Button disabled={processing}>
                                    {t('form.publish')}
                                </Button>
                            </div>
                        </>
                    )}
                </Form>

                {skippedCount > 0 && (
                    <p className="text-muted-foreground text-center text-xs">
                        {t('skipped', { count: skippedCount })}
                    </p>
                )}

                <div className="mb-4 min-w-0 space-y-4">
                    {validPosts.map((post) => (
                        <PostItem
                            key={post.id}
                            post={post}
                            isOwner={post.user.id === auth.user.id}
                        />
                    ))}

                    {validPosts.length === 0 && (
                        <p className="text-muted-foreground text-center">
                            {t('empty')}
                        </p>
                    )}
                </div>

                {validPosts.length > 0 && (
                    <InfiniteScrollSentinel
                        hasMore={hasMore}
                        isLoading={isLoading}
                        failed={failed}
                        onLoadMore={loadMore}
                        loadingLabel={tCommon('infiniteScroll.loadingMore')}
                        endLabel={tCommon('infiniteScroll.endOfFeed')}
                        retryLabel={tCommon('infiniteScroll.loadMoreFailed')}
                    />
                )}
            </div>
        </>
    );
}

PostsIndex.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('posts:title'),
            href: PostController.index(),
        },
    ],
});
