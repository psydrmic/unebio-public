import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';

export default function ExportData({
    nextDataExportAt,
}: {
    nextDataExportAt: string | null;
}) {
    const nextAvailableAt = nextDataExportAt
        ? new Date(nextDataExportAt)
        : null;
    const canExport = !nextAvailableAt || nextAvailableAt <= new Date();

    return (
        <div className="space-y-6">
            <Heading
                variant="small"
                title="Exporter tes données"
                description="Télécharge une copie de tes données personnelles"
            />
            <div className="space-y-4 rounded-lg border p-4">
                <p className="text-muted-foreground text-sm">
                    Récupère un fichier contenant ton profil, tes publications,
                    tes commentaires et le reste de tes données avant de fermer
                    ton compte. Limité à une exportation par mois.
                </p>

                {canExport ? (
                    <Button variant="outline" asChild>
                        <a
                            href={ProfileController.export().url}
                            data-test="export-data-button"
                        >
                            Exporter mes données
                        </a>
                    </Button>
                ) : (
                    <div className="space-y-2">
                        <Button variant="outline" disabled>
                            Exporter mes données
                        </Button>
                        <p className="text-muted-foreground text-sm">
                            Prochaine exportation disponible le{' '}
                            {nextAvailableAt?.toLocaleDateString('fr-CA')}.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
