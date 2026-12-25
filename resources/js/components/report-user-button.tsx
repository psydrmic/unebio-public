import { Form } from '@inertiajs/react';
import { Flag } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const REASON_KEYS = [
    'inappropriateBehavior',
    'fakeProfile',
    'harassment',
    'offensiveContent',
    'spamOrScam',
    'other',
] as const;

/**
 * Bouton "Signaler" à placer sur la page Bio publique d'un utilisateur,
 * ou sur un post pour signaler son auteur.
 * Usage : <ReportUserButton userId={user.id} />
 */
export default function ReportUserButton({ userId }: { userId: number }) {
    const { t } = useTranslation('common');
    const [open, setOpen] = useState(false);

    if (!open) {
        return (
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-xs font-medium"
            >
                <Flag className="h-3.5 w-3.5" />
                {t('report.button')}
            </button>
        );
    }

    return (
        <Form
            method="post"
            action={`/users/${userId}/report`}
            options={{ preserveScroll: true }}
            onSuccess={() => setOpen(false)}
            className="border-sidebar-border/70 dark:border-sidebar-border space-y-2 rounded-lg border p-3"
        >
            {({ processing, errors }) => (
                <>
                    <select
                        name="reason"
                        required
                        className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border px-2 py-1.5 text-sm"
                        defaultValue=""
                    >
                        <option value="" disabled>
                            {t('report.chooseReason')}
                        </option>
                        {REASON_KEYS.map((key) => {
                            const reason = t(`report.reasons.${key}`);

                            return (
                                <option key={key} value={reason}>
                                    {reason}
                                </option>
                            );
                        })}
                    </select>
                    {errors.reason && (
                        <p className="text-xs text-red-600">{errors.reason}</p>
                    )}

                    <textarea
                        name="details"
                        placeholder={t('report.detailsPlaceholder')}
                        rows={2}
                        className="border-sidebar-border/70 dark:border-sidebar-border w-full rounded-lg border px-2 py-1.5 text-sm"
                    />

                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-900"
                        >
                            {t('actions.cancel')}
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                        >
                            {t('report.submit')}
                        </button>
                    </div>
                </>
            )}
        </Form>
    );
}
