<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\User;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        $this->guardAgainstAutomatedSubmission($input);

        Validator::make($input, [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),
        ])->validate();

        return User::create([
            'name' => $input['name'],
            'email' => $input['email'],
            'password' => $input['password'],
        ]);
    }

    /**
     * Rejette silencieusement les soumissions clairement automatisées, sans
     * jamais se prononcer sur l'identité ou la légitimité de la personne
     * derrière le courriel : seul le comportement de soumission compte.
     *
     * - Champ piège (honeypot) : un champ texte invisible pour un humain
     *   (positionné hors écran, pas en display:none) mais que la plupart
     *   des robots remplissent aveuglément.
     * - Délai minimum : un humain ne peut pas raisonnablement remplir un
     *   formulaire d'inscription en moins de quelques secondes. Le jeton
     *   est chiffré côté serveur au moment de l'affichage du formulaire,
     *   donc impossible à falsifier depuis le client.
     *
     * Échoue avec une erreur de validation générique (indiscernable d'une
     * erreur normale) plutôt que de révéler le mécanisme anti-robot.
     *
     * @param  array<string, string>  $input
     */
    private function guardAgainstAutomatedSubmission(array $input): void
    {
        $genericError = fn () => ValidationException::withMessages([
            'email' => __('messages.registration.generic_error'),
        ]);

        if (filled($input['verify_hp'] ?? null)) {
            throw $genericError();
        }

        $renderedAt = $this->decryptRenderToken($input['render_token'] ?? null);
        $minFillSeconds = (int) config('security.registration_min_fill_seconds', 2);

        if ($renderedAt === null || $renderedAt->diffInSeconds(now()) < $minFillSeconds) {
            throw $genericError();
        }
    }

    private function decryptRenderToken(?string $token): ?Carbon
    {
        if (! $token) {
            return null;
        }

        try {
            $timestamp = Crypt::decryptString($token);
        } catch (DecryptException) {
            return null;
        }

        if (! ctype_digit($timestamp)) {
            return null;
        }

        return Carbon::createFromTimestamp((int) $timestamp);
    }
}
