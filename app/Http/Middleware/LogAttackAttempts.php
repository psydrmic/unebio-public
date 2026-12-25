<?php

namespace App\Http\Middleware;

use App\Models\AttackAttempt;
use App\Models\BannedIp;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpFoundation\Response;

class LogAttackAttempts
{
    public function handle(Request $request, Closure $next): Response
    {
        $ip = $request->ip();

        // IP de confiance : jamais bannies (remplace TON_IP_ICI par ton IP publique)
        $whitelist = ['127.0.0.1', '::1', 'TON_IP_ICI'];

        // 1. IP déjà bannie : on coupe tout de suite (liste en cache 60 s)
        $bannies = Cache::remember('banned_ips', 60, fn () => BannedIp::pluck('ip')->all());
        if (in_array($ip, $bannies, true)) {
            abort(403);
        }

        // 2. Chemin piège : on enregistre, on bannit, on bloque
        $patterns = [
            'wp-login', 'wp-admin', 'wp-content', 'wp-includes',
            'xmlrpc.php', '.env', '.git', 'phpmyadmin', 'phpinfo',
            'administrator', 'cgi-bin', 'shell', 'eval-stdin',
        ];

        $path = strtolower($request->path());

        foreach ($patterns as $p) {
            if (str_contains($path, $p) && !in_array($ip, $whitelist, true)) {
                AttackAttempt::create([
                    'ip' => $ip,
                    'path' => '/' . mb_substr($request->path(), 0, 200),
                    'user_agent' => mb_substr((string) $request->userAgent(), 0, 250),
                ]);

                BannedIp::firstOrCreate(
                    ['ip' => $ip],
                    ['reason' => 'Chemin piège : ' . mb_substr($path, 0, 150)]
                );

                Cache::forget('banned_ips');

                abort(403);
            }
        }

        return $next($request);
    }
}
