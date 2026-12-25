<?php

namespace App\Providers;

use Carbon\CarbonImmutable;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureRateLimiting();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }

    /**
     * Limites appliquées uniquement aux comptes tout neufs (voir
     * User::isNewAccount() et config/security.php), sur les actions les
     * plus visibles en cas d'abus massif : publier et démarrer une
     * conversation. Un compte plus ancien que la fenêtre configurée n'est
     * pas concerné (Limit::none()).
     */
    private function configureRateLimiting(): void
    {
        RateLimiter::for('new-account-posts', function (Request $request) {
            return $request->user()?->isNewAccount()
                ? Limit::perDay(config('security.new_account_daily_post_limit', 10))->by($request->user()->id)
                : Limit::none();
        });

        RateLimiter::for('new-account-conversations', function (Request $request) {
            return $request->user()?->isNewAccount()
                ? Limit::perDay(config('security.new_account_daily_conversation_limit', 10))->by($request->user()->id)
                : Limit::none();
        });

        $this->configureClimatDownloadRateLimiting();
    }

    /**
     * La page /climat est publique (pas de compte requis) : les
     * téléchargements du CSV et des images sont donc limités par IP
     * plutôt que par utilisateur, pour freiner un script qui viendrait
     * boucler dessus sans pour autant gêner un visiteur normal.
     */
    private function configureClimatDownloadRateLimiting(): void
    {
        RateLimiter::for('climat-csv-download', function (Request $request) {
            return Limit::perHour(config('security.climat_csv_download_hourly_limit', 20))
                ->by($request->ip());
        });

        RateLimiter::for('climat-image-download', function (Request $request) {
            return Limit::perHour(config('security.climat_image_download_hourly_limit', 40))
                ->by($request->ip());
        });
    }
}
