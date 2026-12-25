import type { User } from './auth';

export type Comment = {
    id: number;
    content: string;
    parent_id: number | null;
    created_at: string;
    user: Pick<User, 'id' | 'name' | 'username' | 'avatar'>;
};

export type PostReactionType = 'like' | 'dislike' | 'share' | 'not_interested';

export type PostReactions = {
    counts: Record<PostReactionType, number>;
    mine: PostReactionType[];
};

export type PollOption = {
    id: number;
    label: string;
    votes: number;
};

export type Poll = {
    id: number;
    options: PollOption[];
    myOptionId: number | null;
    totalVotes: number;
};

export type Post = {
    id: number;
    content: string | null;
    image: string | null;
    images?: string[] | null;
    link_url: string | null;
    link_title: string | null;
    link_description: string | null;
    link_image: string | null;
    created_at: string;
    updated_at: string;
    user: Pick<User, 'id' | 'name' | 'username' | 'avatar' | 'city'>;
    comments?: Comment[];
    reactions?: PostReactions;
    poll?: Poll | null;
};

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    links: { url: string | null; label: string; active: boolean }[];
};

/**
 * Page d'un feed à défilement infini : pas de compte total ni de numéro de
 * page, juste de quoi demander la suite (offset/limite côté serveur).
 */
export type FeedPage<T> = {
    data: T[];
    nextOffset: number;
    hasMore: boolean;
};
