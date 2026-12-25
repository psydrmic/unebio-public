<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" dir="{{ in_array(app()->getLocale(), ['ar', 'ur', 'fa'], true) ? 'rtl' : 'ltr' }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Inline script to detect system dark mode preference and apply it immediately --}}
        <script>
            (function() {
                const appearance = '{{ $appearance ?? "system" }}';

                if (appearance === 'system') {
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            })();
        </script>

        {{-- Écran de démarrage affiché uniquement quand l'app est ouverte
             depuis son icône installée (mode standalone), jamais dans un
             onglet de navigateur classique. Doit tourner avant le <body>
             pour être visible dès le premier paint, sans flash. --}}
        <script>
            (function() {
                const isStandalone = window.matchMedia('(display-mode: standalone)').matches
                    || window.navigator.standalone === true;

                if (isStandalone) {
                    document.documentElement.classList.add('pwa-launch');
                }
            })();
        </script>

        <style>
            #pwa-splash {
                display: none;
                position: fixed;
                inset: 0;
                z-index: 9999;
                align-items: center;
                justify-content: center;
                flex-direction: column;
                gap: 1rem;
                background: linear-gradient(135deg, rgba(8, 47, 73, 0.95), rgba(3, 105, 161, 0.85) 50%, rgba(14, 165, 233, 0.7));
                opacity: 1;
                transition: opacity 300ms ease;
            }

            html.pwa-launch #pwa-splash {
                display: flex;
            }

            #pwa-splash.pwa-splash-hide {
                opacity: 0;
                pointer-events: none;
            }

            #pwa-splash img {
                height: 4.5rem;
                width: 4.5rem;
                border-radius: 1.25rem;
                background: rgba(255, 255, 255, 0.95);
                padding: 0.6rem;
                box-shadow: 0 10px 30px rgba(3, 25, 45, 0.35);
            }

            #pwa-splash span {
                font-family: 'Instrument Sans', ui-sans-serif, system-ui, sans-serif;
                font-size: 1.375rem;
                font-weight: 800;
                letter-spacing: -0.01em;
                color: #fff;
            }
        </style>

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }

            html.dark {
                background-color: oklch(0.145 0 0);
            }
        </style>

        <link rel="icon" href="/images/favicon.ico" sizes="any">
        <link rel="icon" href="/images/favicon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
        <link rel="manifest" href="/manifest.webmanifest">
        <meta name="theme-color" content="#0a0a0a">
        <meta name="mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
        <meta name="apple-mobile-web-app-title" content="UneBio">

        {{-- Valeurs par défaut : chaque page les remplace via le composant
             React <SeoHead>, mais elles servent de repli pour les robots qui
             ne dévalent pas le JS et pour le tout premier paint. --}}
        <meta name="description" content="{{ config('app.name') }} — Un réseau social 100% canadien pour rester connecté à ceux qui vous entourent. Découvrez des personnes de votre région, créez votre profil et échangez simplement avec votre communauté.">
        <link rel="canonical" href="{{ config('app.public_url').'/'.ltrim(request()->path(), '/') }}">
        <meta property="og:site_name" content="{{ config('app.name') }}">
        <meta property="og:type" content="website">
        <meta property="og:image" content="{{ config('app.public_url') }}/images/cover.jpg">
        <meta name="twitter:card" content="summary_large_image">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <div id="pwa-splash">
            <img src="/images/logo.svg" alt="">
            <span>Unebio.com</span>
        </div>

        <script>
            (function() {
                const splash = document.getElementById('pwa-splash');

                if (!document.documentElement.classList.contains('pwa-launch')) {
                    return;
                }

                setTimeout(function() {
                    splash.classList.add('pwa-splash-hide');
                    setTimeout(function() {
                        splash.remove();
                    }, 300);
                }, 1800);
            })();
        </script>

        <x-inertia::app />
    </body>
</html>
