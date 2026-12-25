import { Head, Link, useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

type GroupData = {
    id: number;
    slug: string;
    name: string;
    description: string | null;
    address: string | null;
    city: string | null;
    phone: string | null;
    website: string | null;
    openingHours: string | null;
    avatarUrl: string | null;
    coverPhotoUrl: string | null;
};

export default function EditGroup({ group }: { group: GroupData }) {
    const { t } = useTranslation('groups');
    const { t: tCommon } = useTranslation('common');
    const { data, setData, post, processing, errors } = useForm({
        name: group.name,
        description: group.description ?? '',
        address: group.address ?? '',
        city: group.city ?? '',
        phone: group.phone ?? '',
        website: group.website ?? '',
        opening_hours: group.openingHours ?? '',
        avatar: null as File | null,
        cover_photo: null as File | null,
        _method: 'put',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        // PHP ne parse pas correctement le corps d'une vraie requête PUT
        // en multipart/form-data — on envoie donc un POST avec _method
        // spoofé, comme pour l'édition des découvertes/vidéos.
        post(`/groupes/${group.id}`, { forceFormData: true });
    };

    return (
        <>
            <Head title={t('edit.headTitle', { name: group.name })} />
            <div className="mx-auto max-w-2xl space-y-4 p-4">
                <h1 className="text-2xl font-semibold">{t('edit.title')}</h1>

                <form onSubmit={submit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-sm font-medium">
                                {t('edit.form.name')}
                            </label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) =>
                                    setData('name', e.target.value)
                                }
                                className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                            />
                            {errors.name && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium">
                                {t('edit.form.city')}
                            </label>
                            <input
                                type="text"
                                value={data.city}
                                onChange={(e) =>
                                    setData('city', e.target.value)
                                }
                                className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium">
                                {t('edit.form.address')}
                            </label>
                            <input
                                type="text"
                                value={data.address}
                                onChange={(e) =>
                                    setData('address', e.target.value)
                                }
                                className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium">
                                {t('edit.form.phone')}
                            </label>
                            <input
                                type="text"
                                value={data.phone}
                                onChange={(e) =>
                                    setData('phone', e.target.value)
                                }
                                className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium">
                                {t('edit.form.website')}
                            </label>
                            <input
                                type="text"
                                value={data.website}
                                onChange={(e) =>
                                    setData('website', e.target.value)
                                }
                                className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                            />
                            {errors.website && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.website}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium">
                                {t('edit.form.openingHours')}
                            </label>
                            <input
                                type="text"
                                value={data.opening_hours}
                                onChange={(e) =>
                                    setData('opening_hours', e.target.value)
                                }
                                className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            {t('edit.form.description')}
                        </label>
                        <textarea
                            value={data.description}
                            onChange={(e) =>
                                setData('description', e.target.value)
                            }
                            rows={4}
                            className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-sm font-medium">
                                {t('edit.form.avatarNew')}
                            </label>
                            {group.avatarUrl && (
                                <img
                                    src={group.avatarUrl}
                                    alt=""
                                    className="mb-2 h-16 w-16 rounded-full object-cover"
                                />
                            )}
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                    setData(
                                        'avatar',
                                        e.target.files?.[0] ?? null,
                                    )
                                }
                                className="text-sm"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium">
                                {t('edit.form.coverNew')}
                            </label>
                            {group.coverPhotoUrl && (
                                <img
                                    src={group.coverPhotoUrl}
                                    alt=""
                                    className="mb-2 h-16 w-full rounded-lg object-cover"
                                />
                            )}
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                    setData(
                                        'cover_photo',
                                        e.target.files?.[0] ?? null,
                                    )
                                }
                                className="text-sm"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-2">
                        <Link
                            href={`/groupes/${group.slug}`}
                            className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-neutral-50 dark:hover:bg-neutral-900"
                        >
                            {tCommon('actions.cancel')}
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50"
                        >
                            {tCommon('actions.save')}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}
