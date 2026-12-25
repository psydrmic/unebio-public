<?php

namespace App\Http\Controllers;

use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ClimatController extends Controller
{
    /**
     * Ordre d'affichage des images générées par scripts/climat/generer_climat.py
     * (voir la commande Artisan climat:generer). La clé de traduction pointe
     * vers resources/js/locales/fr/climat.json, et sert aussi d'identifiant
     * pour le téléchargement individuel d'une image (downloadImage ci-dessous).
     */
    private const IMAGES = [
        ['file' => 'moyennes_climatiques.jpg', 'key' => 'averages'],
        ['file' => 'moyennes_mensuelles.jpg', 'key' => 'monthlyAverages'],
        ['file' => '03_anomalies_quotidiennes.jpg', 'key' => 'dailyAnomalies'],
        ['file' => '04_comparaison_moyennes_mobiles.jpg', 'key' => 'movingAveragesComparison'],
        ['file' => '05_15_derniers_jours.jpg', 'key' => 'last15Days'],
        ['file' => 'records_climatiques.jpg', 'key' => 'records'],
        ['file' => '06_evolution_mensuelle_2022.jpg', 'key' => 'monthlyEvolution'],
    ];

    /**
     * Nom du fichier CSV traité (anomalies converties vers 1850-1900),
     * écrit par generer_climat.py dans le dossier de travail privé
     * (storage/app/climat-tmp, jamais servi publiquement) — voir
     * GenererImagesClimat::handle(). Téléchargé via downloadCsv() ci-dessous
     * plutôt que servi directement, pour que la limite anti-abus s'applique.
     */
    private const PROCESSED_CSV_FILENAME = 'copernicus_modifie.csv';

    public function index(Request $request): Response|JsonResponse
    {
        $disk = Storage::disk('public');

        $data = $this->readDashboardData($disk);
        $descriptions = $data['imageDescriptions'] ?? [];
        $data = $data === [] ? null : $data;

        $available = collect(self::IMAGES)
            ->map(function (array $entry) use ($disk) {
                $path = 'climat/'.$entry['file'];

                return $disk->exists($path)
                    ? ['path' => $path, 'key' => $entry['key'], 'lastModified' => $disk->lastModified($path)]
                    : null;
            })
            ->filter()
            ->values();

        $lastUpdatedAt = $available->max('lastModified');

        $images = $available->map(fn (array $entry) => [
            'url' => $disk->url($entry['path']).'?v='.$entry['lastModified'],
            'key' => $entry['key'],
            'description' => $descriptions[$entry['key']] ?? null,
        ])->values();

        // Formaté côté serveur (plutôt que via Date::toLocaleString côté
        // client) : le SSR et l'hydratation client doivent produire
        // exactement le même texte, ce qui n'est pas garanti par
        // l'API Intl du navigateur, qui dépend du fuseau horaire et des
        // données ICU locales de chaque environnement.
        $lastUpdatedLabel = null;

        if ($lastUpdatedAt) {
            $lastUpdated = Carbon::createFromTimestamp($lastUpdatedAt)->timezone('America/Toronto');
            $lastUpdated->locale(app()->getLocale());
            $lastUpdatedLabel = $lastUpdated->translatedFormat('d F Y à H:i');
        }

        if ($request->wantsJson()) {
            return response()->json([
                'images' => $images,
                'lastUpdatedLabel' => $lastUpdatedLabel,
                'data' => $data,
                'csvAvailable' => $this->processedCsvPath() !== null,
            ]);
        }

        return Inertia::render('climat', [
            'images' => $images,
            'lastUpdatedLabel' => $lastUpdatedLabel,
            'data' => $data,
            'csvAvailable' => $this->processedCsvPath() !== null,
        ]);
    }

    /**
     * Sert le CSV des anomalies converties vers 1850-1900 (colonnes :
     * date, ano_91-20, offset_quotidien_1850-1900, ano_1850-1900, status)
     * en téléchargement direct. Route protégée par le middleware
     * throttle:climat-csv-download (voir AppServiceProvider et routes/web.php)
     * pour limiter les abus, la page étant publique et sans compte requis.
     */
    public function downloadCsv(): BinaryFileResponse|HttpResponse
    {
        $path = $this->processedCsvPath();

        if ($path === null) {
            abort(404);
        }

        // filemtime() peut en théorie renvoyer false (erreur de lecture) même
        // si is_file() vient de confirmer l'existence du fichier (race
        // condition, permissions) : on retombe alors sur l'heure courante
        // plutôt que de planter, seul l'horodatage du nom de fichier en pâtit.
        $mtime = filemtime($path);

        $date = Carbon::createFromTimestamp($mtime === false ? time() : $mtime)->format('Y-m-d');

        return response()->download(
            $path,
            "unebio-climat-anomalies-1850-1900-{$date}.csv",
            ['Content-Type' => 'text/csv'],
        );
    }

    /**
     * Sert une des 7 images climatiques en téléchargement forcé (plutôt
     * que l'affichage inline utilisé sur la page). Même throttle que
     * downloadCsv, sur un compteur séparé (climat-image-download).
     */
    public function downloadImage(string $key): StreamedResponse
    {
        $entry = collect(self::IMAGES)->firstWhere('key', $key);

        abort_if($entry === null, 404);

        $disk = Storage::disk('public');
        $path = 'climat/'.$entry['file'];

        abort_unless($disk->exists($path), 404);

        return $disk->download($path, "unebio-climat-{$key}.jpg");
    }

    /**
     * Chemin absolu du CSV traité, ou null s'il n'a pas encore été généré
     * (avant la première exécution de climat:generer sur ce serveur).
     */
    private function processedCsvPath(): ?string
    {
        $path = storage_path('app/climat-tmp/'.self::PROCESSED_CSV_FILENAME);

        return is_file($path) ? $path : null;
    }

    /**
     * Décode climat_data.json (écrit par exporter_donnees_json() dans
     * scripts/climat/generer_climat.py) : indicateur du jour, moyennes
     * mobiles, calendrier des anomalies, records et méthodologie. Renvoie
     * un tableau vide si le fichier n'existe pas encore — la page affiche
     * alors uniquement la galerie d'images (comportement historique).
     *
     * @return array<string, mixed>
     */
    private function readDashboardData(Filesystem $disk): array
    {
        $path = 'climat/climat_data.json';

        if (! $disk->exists($path)) {
            return [];
        }

        $decoded = json_decode($disk->get($path), associative: true);

        return is_array($decoded) ? $decoded : [];
    }
}
