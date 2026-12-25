<?php

namespace App\Http\Controllers\Api;
use Laravel\Fortify\Contracts\TwoFactorAuthenticationProvider;
use Laravel\Fortify\Fortify;
use App\Concerns\PasswordValidationRules;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Authentification pour le client mobile natif (Android) : jetons Sanctum
 * plutôt que la session cookie utilisée par le site web.
 */
class AuthController extends Controller
{
    use PasswordValidationRules;

    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique(User::class)],
            'password' => $this->passwordRules(),
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
        ]);

        $user->sendEmailVerificationNotification();

        return response()->json([
            'token' => $user->createToken('android')->plainTextToken,
            'user' => $this->transformUser($user),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => [__('auth.failed')],
            ]);
        }

        if ($user->isSuspended()) {
            abort(403, $user->suspension_reason
                ?? 'Ton compte a été suspendu. Contacte le support pour plus de détails.');
        }
        if ($user->hasEnabledTwoFactorAuthentication()) {
            $code = (string) $request->input('code');

            $valide = $code !== '' && app(TwoFactorAuthenticationProvider::class)->verify(
                Fortify::currentEncrypter()->decrypt($user->two_factor_secret),
                $code
            );

            if (! $valide) {
                throw ValidationException::withMessages([
                    'code' => ['Code de double authentification requis ou invalide.'],
                ]);
            }
        }
        return response()->json([
            'token' => $user->createToken('android')->plainTextToken,
            'user' => $this->transformUser($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['ok' => true]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json($this->transformUser($request->user()));
    }

    /**
     * @return array<string, mixed>
     */
    private function transformUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'email' => $user->email,
            'city' => $user->city,
            'avatarUrl' => $user->avatarUrl(),
            'isEmailVerified' => $user->hasVerifiedEmail(),
            'isProfileComplete' => $user->hasCompletedProfile(),
            'healthPoints' => $user->displayedHealthPoints(),
            'manaPoints' => $user->mana_points,
        ];
    }
}
