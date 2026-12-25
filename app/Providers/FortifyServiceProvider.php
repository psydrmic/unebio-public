<?php

namespace App\Providers;

use App\Actions\Fortify\CreateNewUser;
use App\Actions\Fortify\ResetUserPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use Laravel\Fortify\Fortify;

class FortifyServiceProvider extends ServiceProvider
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
        $this->configureActions();
        $this->configureViews();
        $this->configureRateLimiting();
    }

    /**
     * Configure Fortify actions.
     */
    private function configureActions(): void
    {
        Fortify::resetUserPasswordsUsing(ResetUserPassword::class);
        Fortify::createUsersUsing(CreateNewUser::class);
    }

    /**
     * Configure Fortify views.
     */
    private function configureViews(): void
    {
        Fortify::loginView(fn (Request $request) => Inertia::render('auth/login', [
            'canResetPassword' => Features::enabled(Features::resetPasswords()),
            'status' => $request->session()->get('status'),
        ]));

        Fortify::resetPasswordView(fn (Request $request) => Inertia::render('auth/reset-password', [
            'email' => $request->email,
            'token' => $request->route('token'),
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]));

        Fortify::requestPasswordResetLinkView(fn (Request $request) => Inertia::render('auth/forgot-password', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::verifyEmailView(fn (Request $request) => Inertia::render('auth/verify-email', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::registerView(fn () => Inertia::render('auth/register', [
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
            // Horodatage chiffré (donc infalsifiable côté client) de
            // l'affichage du formulaire, utilisé pour rejeter les
            // soumissions trop rapides pour être humaines. Voir
            // CreateNewUser::guardAgainstAutomatedSubmission().
            'renderToken' => Crypt::encryptString((string) now()->timestamp),
        ]));

        Fortify::twoFactorChallengeView(fn () => Inertia::render('auth/two-factor-challenge'));

        Fortify::confirmPasswordView(fn () => Inertia::render('auth/confirm-password'));
    }

    /**
     * Configure rate limiting.
     */
    private function configureRateLimiting(): void
    {
        RateLimiter::for('two-factor', function (Request $request) {
            return Limit::perMinute(5)->by($request->session()->get('login.id'));
        });

        RateLimiter::for('login', function (Request $request) {
            $throttleKey = Str::transliterate(Str::lower($request->input(Fortify::username())).'|'.$request->ip());

            return Limit::perMinute(5)->by($throttleKey);
        });

        RateLimiter::for('passkeys', function (Request $request) {
            return Limit::perMinute(10)->by(
                ($request->input('credential.id') ?: $request->session()->getId()).'|'.$request->ip(),
            );
        });

        // Inscription : freine la création massive de comptes depuis une
        // même IP, sans jamais se baser sur l'adresse courriel fournie
        // (qui peut être légitime même si elle "a l'air bizarre").
        RateLimiter::for('register', function (Request $request) {
            return Limit::perMinutes(
                config('security.registration_decay_minutes', 1),
                config('security.registration_max_attempts', 5),
            )->by($request->ip());
        });

        // Réinitialisation de mot de passe : par courriel ciblé + IP (pour
        // ne pas laisser quelqu'un spammer la boîte de réception d'une
        // autre personne), et par IP seule pour la soumission du nouveau
        // mot de passe.
        RateLimiter::for('password-email', function (Request $request) {
            $throttleKey = Str::transliterate(Str::lower((string) $request->input('email')).'|'.$request->ip());

            return Limit::perMinutes(
                config('security.password_reset_decay_minutes', 1),
                config('security.password_reset_max_attempts', 5),
            )->by($throttleKey);
        });

        RateLimiter::for('password-update', function (Request $request) {
            return Limit::perMinutes(
                config('security.password_reset_decay_minutes', 1),
                config('security.password_reset_max_attempts', 5),
            )->by($request->ip());
        });

        // Vérification de courriel (lien cliqué + bouton "renvoyer") :
        // protège le quota du forfait Brevo (300 courriels/jour) avec un
        // court délai entre deux renvois, par utilisateur connecté.
        RateLimiter::for('verification', function (Request $request) {
            return Limit::perSecond(
                1,
                config('security.verification_resend_cooldown_seconds', 60),
            )->by($request->user()?->id ?: $request->ip());
        });
    }
}
