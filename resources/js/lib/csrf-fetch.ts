/**
 * fetch() wrapper for same-origin JSON API calls, attaching the CSRF token
 * Laravel already writes to the `XSRF-TOKEN` cookie on every web request
 * (same cookie Inertia's own client reads internally).
 */
function getCsrfToken(): string | null {
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : null;
}

export type ValidationErrorBody = {
    message?: string;
    errors?: Record<string, string[]>;
};

export class ApiError extends Error {
    status: number;
    body: ValidationErrorBody | null;

    constructor(status: number, body: ValidationErrorBody | null) {
        super(`Request failed (${status})`);
        this.status = status;
        this.body = body;
    }
}

export async function jsonFetch<T>(
    url: string,
    options: RequestInit = {},
): Promise<T> {
    const token = getCsrfToken();

    const headers = new Headers({
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    });
    if (token) headers.set('X-XSRF-TOKEN', token);
    if (options.headers) {
        new Headers(options.headers).forEach((value, key) =>
            headers.set(key, value),
        );
    }

    const response = await fetch(url, {
        ...options,
        credentials: 'same-origin',
        headers,
    });

    const body = await response.json().catch(() => null);

    if (!response.ok) {
        throw new ApiError(response.status, body);
    }

    return body as T;
}
