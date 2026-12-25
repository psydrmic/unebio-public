<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class LinkPreviewService
{
    /**
     * Trouve la première URL http(s) dans un texte, ou null s'il n'y en a pas.
     *
     * Le contenu d'un post peut être du HTML (éditeur Tiptap), où une URL
     * tapée est automatiquement entourée d'une balise <a href="...">...</a>
     * (autolink) sans espace avant la balise suivante — chercher l'URL
     * directement dans le HTML brut risquerait d'avaler des bouts de
     * balise (guillemets, attributs...) dans le résultat. On retire donc
     * d'abord les balises pour ne chercher que dans le texte visible.
     */
    public static function extractFirstUrl(?string $text): ?string
    {
        if (! $text) {
            return null;
        }

        if (preg_match('/https?:\/\/[^\s<]+/i', strip_tags($text), $matches)) {
            return rtrim($matches[0], '.,;!?)');
        }

        return null;
    }

    /**
     * Récupère les métadonnées Open Graph (titre, description, image) d'une URL.
     * Retourne null si l'URL est invalide, dangereuse, ou si l'extraction échoue.
     *
     * @return array{url: string, title: string, description: string|null, image: string|null}|null
     */
    public static function fetch(string $url): ?array
    {
        // YouTube bloque souvent les requêtes automatisées avec une page
        // de consentement aux cookies au lieu du vrai contenu, rendant le
        // scraping classique peu fiable. On utilise plutôt leur API
        // officielle oEmbed, conçue exactement pour ce cas d'usage.
        if ($youtubeId = self::extractYouTubeId($url)) {
            return self::fetchYouTube($url, $youtubeId);
        }

        if (! self::isSafeUrl($url)) {
            return null;
        }

        try {
            $response = Http::timeout(5)
                ->withUserAgent('Mozilla/5.0 (compatible; UnebioBot/1.0; +https://unebio.com)')
                ->get($url);

            if (! $response->successful()) {
                return null;
            }

            // Limite la taille lue pour éviter de traiter des pages énormes.
            $html = substr($response->body(), 0, 1_000_000);

            // On ne fait confiance à l'encodage déclaré (header ou <meta
            // charset>) QUE si le <head> n'est pas déjà du UTF-8 valide —
            // certains sites annoncent un mauvais encodage alors que leur
            // contenu est bel et bien en UTF-8, et convertir dans ce cas
            // casse tout (double encodage, ex: "é" devient "Ã©"). On ne
            // vérifie que les ~20 premiers Ko (où vivent toujours <title>
            // et les <meta>) plutôt que la page entière : un octet isolé
            // invalide ailleurs (script, ressource tierce...) ferait sinon
            // échouer la vérification sur un document par ailleurs
            // parfaitement valide.
            $headSample = substr($html, 0, 20_000);

            if (! mb_check_encoding($headSample, 'UTF-8')) {
                $encoding = self::detectEncoding($response->header('Content-Type'), $html) ?: 'ISO-8859-1';

                if ($encoding !== 'UTF-8') {
                    $converted = @iconv($encoding, 'UTF-8//IGNORE', $html);

                    if ($converted !== false) {
                        $html = $converted;
                    }
                }
            }

            $dom = new \DOMDocument;
            libxml_use_internal_errors(true);
            // Le préfixe XML force DOMDocument à interpréter le HTML en
            // UTF-8 — sans ça, les caractères accentués (é, à, ç...) sont
            $dom->loadHTML('<?xml encoding="UTF-8">'.$html);
            libxml_clear_errors();

            $title = self::getMeta($dom, 'og:title') ?? self::getTitleTag($dom);

            if (! $title) {
                return null;
            }

            return [
                'url' => $url,
                'title' => mb_substr(self::fixDoubleEncoding(trim($title)), 0, 255),
                'description' => self::nullableSubstr(self::fixDoubleEncoding(self::getMeta($dom, 'og:description')), 500),
                'image' => self::downloadAndCompressImage(self::resolveImageUrl(self::getMeta($dom, 'og:image'), $url)),
            ];
        } catch (\Throwable $e) {
            Log::info('LinkPreviewService: échec extraction', ['url' => $url, 'error' => $e->getMessage()]);

            return null;
        }
    }

    /**
     * Bloque les URLs qui ne sont pas de vraies adresses web publiques,
     * pour éviter qu'un utilisateur fasse requêter le serveur vers son
     * propre réseau interne (SSRF).
     */
    private static function isSafeUrl(string $url): bool
    {
        $parts = parse_url($url);

        if (! $parts || ! in_array($parts['scheme'] ?? null, ['http', 'https'], true) || empty($parts['host'])) {
            return false;
        }

        $host = $parts['host'];

        // Bloque localhost et variantes évidentes.
        if (in_array(strtolower($host), ['localhost', '127.0.0.1', '::1', '0.0.0.0'], true)) {
            return false;
        }

        $ip = filter_var($host, FILTER_VALIDATE_IP) ? $host : gethostbyname($host);

        if (filter_var($ip, FILTER_VALIDATE_IP)) {
            // Rejette les IP privées/réservées (réseau interne, loopback, link-local, etc.)
            if (! filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
                return false;
            }
        }

        return true;
    }

    private static function getMeta(\DOMDocument $dom, string $property): ?string
    {
        foreach ($dom->getElementsByTagName('meta') as $tag) {
            if ($tag->getAttribute('property') === $property || $tag->getAttribute('name') === $property) {
                $content = $tag->getAttribute('content');

                return $content !== '' ? $content : null;
            }
        }

        return null;
    }

    private static function getTitleTag(\DOMDocument $dom): ?string
    {
        $titles = $dom->getElementsByTagName('title');

        return $titles->length > 0 ? $titles->item(0)->textContent : null;
    }

    private static function resolveImageUrl(?string $image, string $baseUrl): ?string
    {
        if (! $image) {
            return null;
        }

        // Certaines pages fournissent une image en URL relative.
        if (! str_starts_with($image, 'http')) {
            $base = parse_url($baseUrl);
            $image = ($base['scheme'] ?? 'https').'://'.($base['host'] ?? '').'/'.ltrim($image, '/');
        }

        return $image;
    }

    /**
     * Télécharge l'image d'aperçu depuis le site distant et la fait passer
     * par ImageCompressor pour en garder une copie locale compressée,
     * plutôt que de faire charger l'image brute du site tiers à chaque
     * affichage. En cas d'échec (image introuvable, trop lente, format
     * invalide...), retourne null plutôt que l'URL distante — mieux vaut
     * pas d'image que de recommencer à alourdir la page.
     */
    private static function downloadAndCompressImage(?string $imageUrl): ?string
    {
        if (! $imageUrl || ! self::isSafeUrl($imageUrl)) {
            return null;
        }

        $tempPath = null;

        try {
            $response = Http::timeout(5)
                ->withUserAgent('Mozilla/5.0 (compatible; UnebioBot/1.0; +https://unebio.com)')
                ->get($imageUrl);

            if (! $response->successful()) {
                return null;
            }

            $contentType = $response->header('Content-Type');

            if (! str_starts_with($contentType, 'image/')) {
                return null;
            }

            // Refuse les images anormalement lourdes plutôt que de les
            // traiter — un site mal intentionné pourrait sinon servir un
            // fichier énorme pour ralentir le serveur.
            if (strlen($response->body()) > 8 * 1024 * 1024) {
                return null;
            }

            $tempPath = tempnam(sys_get_temp_dir(), 'linkpreview_');
            file_put_contents($tempPath, $response->body());

            $uploaded = new UploadedFile($tempPath, basename(parse_url($imageUrl, PHP_URL_PATH) ?: 'image.jpg'), $contentType, null, true);

            $path = ImageCompressor::store($uploaded, 'link-previews');

            return asset('storage/'.$path);
        } catch (\Throwable $e) {
            Log::info('LinkPreviewService: échec téléchargement image', ['url' => $imageUrl, 'error' => $e->getMessage()]);

            return null;
        } finally {
            if ($tempPath && file_exists($tempPath)) {
                unlink($tempPath);
            }
        }
    }

    private static function nullableSubstr(?string $value, int $length): ?string
    {
        return $value ? mb_substr(trim($value), 0, $length) : null;
    }

    /**
     * Détermine l'encodage réel d'une page, dans l'ordre de fiabilité :
     * en-tête HTTP Content-Type, puis balise <meta charset>, puis
     * <meta http-equiv="Content-Type">. Retourne 'UTF-8' par défaut si
     * rien n'est trouvé (cas le plus courant sur le web moderne).
     */
    private static function detectEncoding(?string $contentTypeHeader, string $html): string
    {
        if ($contentTypeHeader && preg_match('/charset=([a-zA-Z0-9\-_]+)/i', $contentTypeHeader, $m)) {
            return self::normalizeEncodingName($m[1]);
        }

        if (preg_match('/<meta[^>]+charset=["\']?([a-zA-Z0-9\-_]+)/i', $html, $m)) {
            return self::normalizeEncodingName($m[1]);
        }

        if (preg_match('/<meta[^>]+http-equiv=["\']content-type["\'][^>]+content=["\'][^"\']*charset=([a-zA-Z0-9\-_]+)/i', $html, $m)) {
            return self::normalizeEncodingName($m[1]);
        }

        return 'UTF-8';
    }

    private static function normalizeEncodingName(string $encoding): string
    {
        $encoding = strtoupper(trim($encoding));

        // iconv ne reconnaît pas toujours les alias courants tels quels.
        return match ($encoding) {
            'ISO88591', 'LATIN1' => 'ISO-8859-1',
            'WINDOWS1252', 'CP1252' => 'Windows-1252',
            default => $encoding,
        };
    }

    /**
     * Corrige le "double encodage UTF-8" : certains sites (souvent de
     * vieux backends PHP) enregistrent ou reservent leur contenu en UTF-8
     * une deuxième fois par erreur, produisant des caractères comme "Ã©"
     * au lieu de "é" — un bug côté source, pas côté extraction. On ne
     * tente la correction que si un motif typique est détecté, et on
     * vérifie que le résultat est un UTF-8 valide avant de l'utiliser,
     * pour ne jamais empirer un texte qui n'a pas ce problème.
     */
    private static function fixDoubleEncoding(?string $value): ?string
    {
        if ($value === null || $value === '') {
            return $value;
        }

        if (! preg_match('/[ÃÂ][\x{0080}-\x{00BF}]/u', $value)) {
            return $value;
        }

        $reversed = @mb_convert_encoding($value, 'ISO-8859-1', 'UTF-8');

        if ($reversed !== '' && mb_check_encoding($reversed, 'UTF-8')) {
            return $reversed;
        }

        return $value;
    }

    /**
     * Extrait l'ID d'une vidéo YouTube depuis n'importe quel format d'URL
     * courant. Retourne null si l'URL n'est pas une vidéo YouTube.
     */
    private static function extractYouTubeId(string $url): ?string
    {
        $parts = parse_url($url);
        $host = strtolower(preg_replace('/^(www\.|m\.)/', '', $parts['host'] ?? ''));
        $path = $parts['path'] ?? '';

        if ($host === 'youtu.be') {
            return trim($path, '/') ?: null;
        }

        if ($host === 'youtube.com') {
            if ($path === '/watch') {
                parse_str($parts['query'] ?? '', $query);

                return isset($query['v']) && is_string($query['v']) ? $query['v'] : null;
            }

            if (str_starts_with($path, '/embed/')) {
                return substr($path, 7) ?: null;
            }

            if (str_starts_with($path, '/shorts/')) {
                return substr($path, 8) ?: null;
            }
        }

        return null;
    }

    /**
     * Récupère titre et vignette via l'API oEmbed officielle de YouTube —
     * fiable et sans scraping, contrairement à la page HTML classique qui
     * redirige souvent vers une page de consentement aux cookies.
     *
     * @return array{url: string, title: string, description: string|null, image: string}
     */
    private static function fetchYouTube(string $url, string $videoId): array
    {
        $fallbackImage = "https://img.youtube.com/vi/{$videoId}/hqdefault.jpg";

        try {
            $response = Http::timeout(5)->get('https://www.youtube.com/oembed', [
                'url' => $url,
                'format' => 'json',
            ]);

            if ($response->successful()) {
                $data = $response->json();

                return [
                    'url' => $url,
                    'title' => mb_substr($data['title'] ?? 'Vidéo YouTube', 0, 255),
                    'description' => isset($data['author_name']) ? 'Par '.$data['author_name'] : null,
                    'image' => $data['thumbnail_url'] ?? $fallbackImage,
                ];
            }
        } catch (\Throwable $e) {
            Log::info('LinkPreviewService: échec oEmbed YouTube', ['url' => $url, 'error' => $e->getMessage()]);
        }

        // Repli si oEmbed échoue aussi : la vignette officielle a une URL
        // prévisible, on peut toujours l'utiliser sans dépendre d'une
        // requête réseau réussie.
        return [
            'url' => $url,
            'title' => 'Vidéo YouTube',
            'description' => null,
            'image' => $fallbackImage,
        ];
    }
}
