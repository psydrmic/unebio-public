import { Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Check, Clock, MapPin, Star, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/lib/i18n';
import SeoHead from '@/components/seo-head';

type EventAttendee = {
    id: number;
    name: string;
    username: string;
    avatarUrl: string | null;
};

type EventItem = {
    id: number;
    title: string;
    description: string | null;
    city: string;
    location: string | null;
    startsAt: string;
    endsAt: string | null;
    organizer: EventAttendee;
    isOwner: boolean;
    goingCount: number;
    interestedCount: number;
    attendees: EventAttendee[];
    myStatus: 'going' | 'interested' | null;
};

type EventsCityProps = {
    city: string;
    events: EventItem[];
};

function cityAvatarUrl(city: string): string {
    return `https://api.dicebear.com/7.x/shapes/svg?seed=${encodeURIComponent(city)}`;
}

export default function EventsCity({ city, events }: EventsCityProps) {
    const { t } = useTranslation('events');

    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        description: '',
        location: '',
        starts_at: '',
        ends_at: '',
        city,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/evenements', {
            preserveScroll: true,
            onSuccess: () =>
                reset(
                    'title',
                    'description',
                    'location',
                    'starts_at',
                    'ends_at',
                ),
        });
    };

    const toggleRsvp = (event: EventItem, status: 'going' | 'interested') => {
        router.post(
            `/evenements/${event.id}/rsvp`,
            { status },
            { preserveScroll: true },
        );
    };

    const cancelEvent = (event: EventItem) => {
        if (!confirm(t('cityView.confirmCancel'))) return;
        router.delete(`/evenements/${event.id}`, { preserveScroll: true });
    };

    return (
        <>
            <SeoHead
                title={t('cityView.pageTitle', { city })}
                description={t('cityView.seoDescription', { city })}
            />
            <div className="mx-auto flex h-full w-full max-w-2xl flex-1 flex-col gap-4 p-4">
                <div className="flex items-center gap-3">
                    <Link
                        href="/evenements"
                        className="text-muted-foreground hover:text-foreground shrink-0"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                    <img
                        src={cityAvatarUrl(city)}
                        alt={city}
                        className="h-12 w-12 shrink-0 rounded-full object-cover"
                    />
                    <div>
                        <h1 className="text-2xl font-semibold">{city}</h1>
                        <p className="text-muted-foreground text-sm">
                            {t('cityView.eventsCount', {
                                count: events.length,
                            })}
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={submit}
                    className="space-y-3 rounded-xl border p-4"
                >
                    <input
                        type="text"
                        value={data.title}
                        onChange={(e) => setData('title', e.target.value)}
                        placeholder={t('cityView.titlePlaceholder')}
                        className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                    />
                    {errors.title && (
                        <p className="text-xs text-red-600">{errors.title}</p>
                    )}

                    <textarea
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                        placeholder={t('cityView.descriptionPlaceholder')}
                        rows={3}
                        className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                    />
                    {errors.description && (
                        <p className="text-xs text-red-600">
                            {errors.description}
                        </p>
                    )}

                    <input
                        type="text"
                        value={data.location}
                        onChange={(e) => setData('location', e.target.value)}
                        placeholder={t('cityView.locationPlaceholder')}
                        className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                    />
                    {errors.location && (
                        <p className="text-xs text-red-600">
                            {errors.location}
                        </p>
                    )}

                    <div className="flex flex-wrap gap-3">
                        <div className="flex-1">
                            <label className="text-muted-foreground text-xs">
                                {t('cityView.startsAt')}
                            </label>
                            <input
                                type="datetime-local"
                                value={data.starts_at}
                                onChange={(e) =>
                                    setData('starts_at', e.target.value)
                                }
                                className="border-sidebar-border/70 dark:border-sidebar-border mt-1 w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                            />
                            {errors.starts_at && (
                                <p className="text-xs text-red-600">
                                    {errors.starts_at}
                                </p>
                            )}
                        </div>
                        <div className="flex-1">
                            <label className="text-muted-foreground text-xs">
                                {t('cityView.endsAt')}
                            </label>
                            <input
                                type="datetime-local"
                                value={data.ends_at}
                                onChange={(e) =>
                                    setData('ends_at', e.target.value)
                                }
                                className="border-sidebar-border/70 dark:border-sidebar-border mt-1 w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                            />
                            {errors.ends_at && (
                                <p className="text-xs text-red-600">
                                    {errors.ends_at}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50"
                        >
                            {t('cityView.publish')}
                        </button>
                    </div>
                </form>

                <div className="space-y-4">
                    {events.length === 0 && (
                        <p className="text-muted-foreground text-center text-sm">
                            {t('cityView.empty', { city })}
                        </p>
                    )}

                    {events.map((event) => (
                        <div
                            key={event.id}
                            className="border-sidebar-border/70 dark:border-sidebar-border space-y-3 rounded-xl border p-4"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <h2 className="font-semibold">
                                        {event.title}
                                    </h2>
                                    <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                                        <Clock className="h-3.5 w-3.5" />
                                        {new Date(
                                            event.startsAt,
                                        ).toLocaleString(i18n.language)}
                                    </p>
                                    {event.location && (
                                        <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                                            <MapPin className="h-3.5 w-3.5" />
                                            {event.location}
                                        </p>
                                    )}
                                </div>
                                {event.isOwner && (
                                    <button
                                        type="button"
                                        onClick={() => cancelEvent(event)}
                                        title={t('cityView.cancel')}
                                        className="text-muted-foreground hover:text-red-600"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                )}
                            </div>

                            {event.description && (
                                <p className="text-sm whitespace-pre-wrap">
                                    {event.description}
                                </p>
                            )}

                            <div className="flex items-center gap-2 text-xs">
                                {event.organizer.avatarUrl ? (
                                    <img
                                        src={event.organizer.avatarUrl}
                                        alt={event.organizer.name}
                                        className="h-5 w-5 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="bg-muted h-5 w-5 rounded-full" />
                                )}
                                <Link
                                    href={`/bio/${event.organizer.username}`}
                                    className="text-muted-foreground hover:underline"
                                >
                                    {t('cityView.organizedBy', {
                                        name: event.organizer.name,
                                    })}
                                </Link>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => toggleRsvp(event, 'going')}
                                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                                        event.myStatus === 'going'
                                            ? 'bg-emerald-600 text-white'
                                            : 'border-sidebar-border/70 dark:border-sidebar-border border'
                                    }`}
                                >
                                    <Check className="h-3.5 w-3.5" />
                                    {t('cityView.going', {
                                        count: event.goingCount,
                                    })}
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        toggleRsvp(event, 'interested')
                                    }
                                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                                        event.myStatus === 'interested'
                                            ? 'bg-amber-500 text-white'
                                            : 'border-sidebar-border/70 dark:border-sidebar-border border'
                                    }`}
                                >
                                    <Star className="h-3.5 w-3.5" />
                                    {t('cityView.interested', {
                                        count: event.interestedCount,
                                    })}
                                </button>
                            </div>

                            {event.attendees.length > 0 && (
                                <div className="flex -space-x-2">
                                    {event.attendees.map((attendee) =>
                                        attendee.avatarUrl ? (
                                            <img
                                                key={attendee.id}
                                                src={attendee.avatarUrl}
                                                alt={attendee.name}
                                                title={attendee.name}
                                                className="border-background h-6 w-6 rounded-full border-2 object-cover"
                                            />
                                        ) : (
                                            <div
                                                key={attendee.id}
                                                title={attendee.name}
                                                className="bg-muted border-background h-6 w-6 rounded-full border-2"
                                            />
                                        ),
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}

EventsCity.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('events:title'),
            href: '/evenements',
        },
    ],
});
