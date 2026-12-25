<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ClimatTest extends TestCase
{
    public function test_guests_can_visit_the_climat_page_with_no_data_generated_yet(): void
    {
        Storage::fake('public');

        $response = $this->get('/');

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('climat')
            ->where('images', [])
            ->where('data', null)
            ->where('csvAvailable', false)
        );
    }

    public function test_the_page_exposes_images_and_dashboard_data_once_generated(): void
    {
        Storage::fake('public');

        Storage::disk('public')->put('climat/moyennes_climatiques.jpg', 'fake-jpg');
        Storage::disk('public')->put('climat/climat_data.json', json_encode([
            'lastRecord' => ['date' => '2026-09-14', 'anomaly18501900' => 1.5],
            'movingAverages' => [],
            'yearlyAverages' => [],
            'monthly' => [],
            'dailyRecent' => [],
            'records' => [
                'hottestMonthsLast5Years' => [],
                'hottestDaysAllTime' => [],
                'coldestDayLast365Days' => null,
            ],
            'methodology' => [],
            'imageDescriptions' => ['averages' => 'Détail de la compilation.'],
            'dataRange' => [],
        ]));

        $response = $this->get('/');

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('climat')
            ->has('images', 1)
            ->where('images.0.key', 'averages')
            ->where('images.0.description', 'Détail de la compilation.')
            ->where('data.lastRecord.anomaly18501900', 1.5)
        );
    }

    public function test_downloading_the_csv_is_rate_limited(): void
    {
        config(['security.climat_csv_download_hourly_limit' => 2]);

        $csvPath = storage_path('app/climat-tmp');
        @mkdir($csvPath, 0755, true);
        file_put_contents($csvPath.'/copernicus_modifie.csv', "date,ano_91-20\n2026-09-14,0.6\n");

        try {
            $this->get(route('climat.download.csv'))->assertOk();
            $this->get(route('climat.download.csv'))->assertOk();
            $this->get(route('climat.download.csv'))->assertStatus(429);
        } finally {
            @unlink($csvPath.'/copernicus_modifie.csv');
            @rmdir($csvPath);
        }
    }

    public function test_downloading_an_unknown_image_key_is_a_404(): void
    {
        $this->get('/climat/telechargement/image/does-not-exist')->assertNotFound();
    }

    public function test_downloading_an_image_is_rate_limited(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('climat/moyennes_climatiques.jpg', 'fake-jpg');

        config(['security.climat_image_download_hourly_limit' => 2]);

        $this->get(route('climat.download.image', 'averages'))->assertOk();
        $this->get(route('climat.download.image', 'averages'))->assertOk();
        $this->get(route('climat.download.image', 'averages'))->assertStatus(429);
    }
}
