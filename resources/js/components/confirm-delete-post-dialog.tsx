import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';

/**
 * Demande une confirmation avant de supprimer une publication : le bouton
 * « Supprimer » (passé en `trigger`) ouvre une fenêtre « Êtes-vous sûr de
 * vouloir supprimer votre publication ? » avec Annuler / Supprimer.
 */
export default function ConfirmDeletePostDialog({
    trigger,
    onConfirm,
    processing = false,
}: {
    trigger: React.ReactNode;
    onConfirm: () => void;
    processing?: boolean;
}) {
    const { t } = useTranslation('common');

    return (
        <Dialog>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent>
                <DialogTitle>{t('deletePost.title')}</DialogTitle>
                <DialogDescription>
                    {t('deletePost.description')}
                </DialogDescription>

                <DialogFooter className="gap-2">
                    <DialogClose asChild>
                        <Button type="button" variant="secondary">
                            {t('actions.cancel')}
                        </Button>
                    </DialogClose>
                    <Button
                        type="button"
                        variant="destructive"
                        disabled={processing}
                        onClick={onConfirm}
                    >
                        {t('deletePost.confirm')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
