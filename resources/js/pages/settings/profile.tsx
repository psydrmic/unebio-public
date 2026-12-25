import { Form, Head, usePage } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import ExportData from '@/components/export-data';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { compressImage } from '@/lib/compress-image';
import i18n from '@/lib/i18n';
import { edit } from '@/routes/profile';
import type { Auth } from '@/types';
import { useState } from 'react';
import { send } from '@/routes/verification';

type PageProps = {
    auth: Auth;
};

export default function Profile({
    mustVerifyEmail,
    status,
    nextDataExportAt,
}: {
    mustVerifyEmail: boolean;
    status?: string;
    nextDataExportAt: string | null;
}) {
    const { t } = useTranslation('settings');
    const { t: tCommon } = useTranslation('common');
    const { auth } = usePage<PageProps>().props;
    const [avatarPreview, setAvatarPreview] = useState<string | null>(
        auth.user.avatar ? `/storage/${auth.user.avatar}` : null,
    );

    return (
        <>
            <Head title={t('profile.pageTitle')} />

            <h1 className="sr-only">{t('profile.pageTitle')}</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title={t('profile.title')}
                    description={t('profile.description')}
                />

                <Form
                    {...ProfileController.update.form()}
                    options={{
                        preserveScroll: true,
                    }}
                    encType="multipart/form-data"
                    className="space-y-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="avatar">
                                    {t('profile.avatar.label')}
                                </Label>

                                {avatarPreview && (
                                    <img
                                        src={avatarPreview}
                                        alt={t('profile.avatar.previewAlt')}
                                        className="h-20 w-20 rounded-full object-cover"
                                    />
                                )}

                                <Input
                                    id="avatar"
                                    type="file"
                                    accept="image/*"
                                    name="avatar"
                                    onChange={async (e) => {
                                        const input = e.target;
                                        const file = input.files?.[0];
                                        if (!file) return;

                                        setAvatarPreview(
                                            URL.createObjectURL(file),
                                        );

                                        // Le formulaire lit directement les
                                        // fichiers de cet input natif au
                                        // moment de la soumission : on
                                        // remplace donc son contenu par la
                                        // version compressée plutôt que de
                                        // passer par un state React.
                                        const compressed =
                                            await compressImage(file);
                                        const dataTransfer = new DataTransfer();
                                        dataTransfer.items.add(compressed);
                                        input.files = dataTransfer.files;
                                    }}
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.avatar}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="name">
                                    {t('profile.name.label')}
                                </Label>

                                <Input
                                    id="name"
                                    className="mt-1 block w-full"
                                    defaultValue={auth.user.name}
                                    name="name"
                                    required
                                    autoComplete="name"
                                    placeholder={t('profile.name.placeholder')}
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.name}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="username">
                                    {t('profile.username.label')}
                                </Label>

                                <Input
                                    id="username"
                                    className="mt-1 block w-full"
                                    defaultValue={auth.user.username}
                                    name="username"
                                    placeholder={t(
                                        'profile.username.placeholder',
                                    )}
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.username}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="bio">
                                    {t('profile.bio.label')}
                                </Label>

                                <Textarea
                                    id="bio"
                                    className="mt-1 block w-full"
                                    defaultValue={auth.user.bio}
                                    name="bio"
                                    placeholder={t('profile.bio.placeholder')}
                                    rows={4}
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.bio}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">
                                    {t('profile.email.label')}
                                </Label>

                                <Input
                                    id="email"
                                    type="email"
                                    className="mt-1 block w-full"
                                    defaultValue={auth.user.email}
                                    name="email"
                                    required
                                    autoComplete="username"
                                    placeholder={t('profile.email.placeholder')}
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.email}
                                />
                            </div>

                            {mustVerifyEmail &&
                                auth.user.email_verified_at === null && (
                                    <div>
                                        <p className="text-muted-foreground -mt-4 text-sm">
                                            {t('profile.email.unverified')}{' '}
                                            <Link
                                                href={send()}
                                                as="button"
                                                className="text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500"
                                            >
                                                {t('profile.email.resendLink')}
                                            </Link>
                                        </p>

                                        {status ===
                                            'verification-link-sent' && (
                                            <div className="mt-2 text-sm font-medium text-green-600">
                                                {t(
                                                    'profile.email.verificationSent',
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}

                            <div className="grid gap-2 rounded-lg border p-4">
                                <div className="flex items-start gap-3">
                                    <input
                                        type="hidden"
                                        name="is_public_profile"
                                        value="0"
                                    />
                                    <input
                                        id="is_public_profile"
                                        type="checkbox"
                                        name="is_public_profile"
                                        value="1"
                                        defaultChecked={
                                            auth.user.is_public_profile ?? false
                                        }
                                        className="mt-1 h-4 w-4"
                                    />
                                    <div>
                                        <Label htmlFor="is_public_profile">
                                            {t('profile.visibility.label')}
                                        </Label>
                                        <p className="text-muted-foreground mt-1 text-sm">
                                            {t('profile.visibility.help')}
                                        </p>
                                    </div>
                                </div>

                                <InputError
                                    className="mt-2"
                                    message={errors.is_public_profile}
                                />
                            </div>

                            <div className="flex items-center gap-4">
                                <Button
                                    disabled={processing}
                                    data-test="update-profile-button"
                                >
                                    {tCommon('actions.save')}
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>

            <ExportData nextDataExportAt={nextDataExportAt} />

            <DeleteUser />
        </>
    );
}

Profile.layout = () => ({
    breadcrumbs: [
        {
            title: i18n.t('settings:profile.pageTitle'),
            href: edit(),
        },
    ],
});
