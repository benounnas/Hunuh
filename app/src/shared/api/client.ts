export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'https://api.example.com').replace(/\/+$/, '');
export const MAP_STYLE_URL =
    process.env.EXPO_PUBLIC_MAP_STYLE_URL ?? 'https://tiles.example.com/styles/hunah/style.json?v=20261218';
export const OFFLINE_MAP_STYLE_URL =
    process.env.EXPO_PUBLIC_OFFLINE_MAP_STYLE_URL ?? 'https://tiles.example.com/styles/hunah-hijaz/style.json';

export type ApiError = {
    status: number;
    code: string;
    detail?: string;
};

let baseUrl = API_URL;
let token: string | null = null;
const listeners = new Set<() => void>();

export function setApiConfig(next: { baseUrl?: string; token?: string | null }) {
    if (next.baseUrl !== undefined) baseUrl = next.baseUrl.replace(/\/+$/, '');
    if (next.token !== undefined) token = next.token;
}

export function getApiToken(): string | null {
    return token;
}

export function onUnauthorized(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

export type ApiInit = Omit<RequestInit, 'body'> & {
    baseUrl?: string;
    body?: BodyInit | Record<string, unknown> | null;
    timeoutMs?: number;
};

function isFormData(body: unknown): body is FormData {
    return typeof FormData !== 'undefined' && body instanceof FormData;
}

function extractCode(payload: unknown): string {
    if (!payload || typeof payload !== 'object') return '';
    const record = payload as Record<string, unknown>;
    const errors = record.errors;
    if (errors && typeof errors === 'object') {
        for (const value of Object.values(errors as Record<string, unknown>)) {
            if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
            if (typeof value === 'string') return value;
        }
    }
    if (typeof record.error === 'string') return record.error;
    if (typeof record.code === 'string') return record.code;
    return '';
}

export async function apiFetch(path: string, init: ApiInit = {}): Promise<Response> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), init.timeoutMs ?? 20000);
    const { baseUrl: baseOverride, timeoutMs: _timeoutMs, body, ...rest } = init;
    const isForm = isFormData(body);
    const requestBody = body == null || isForm || typeof body === 'string' ? (body as BodyInit | null | undefined) : JSON.stringify(body);

    try {
        return await fetch(`${(baseOverride ?? baseUrl).replace(/\/+$/, '')}/api/v1/${path.replace(/^\//, '')}`, {
            ...rest,
            body: requestBody,
            signal: controller.signal,
            headers: {
                Accept: 'application/json',
                ...(requestBody && !isForm && typeof requestBody === 'string' ? { 'Content-Type': 'application/json' } : {}),
                ...(token && !baseOverride ? { Authorization: `Bearer ${token}` } : {}),
                ...rest.headers,
            },
        });
    } catch (error) {
        const aborted = error instanceof Error && error.name === 'AbortError';
        throw { status: 0, code: aborted ? 'timeout' : 'network' } satisfies ApiError;
    } finally {
        clearTimeout(timeout);
    }
}

export async function api<T>(path: string, init: ApiInit = {}): Promise<T> {
    const response = await apiFetch(path, init);
    const text = await response.text();
    let payload: unknown = {};
    try {
        payload = text ? JSON.parse(text) : {};
    } catch {
        payload = {};
    }

    if (!response.ok) {
        const error: ApiError = {
            status: response.status,
            code: extractCode(payload) || `http_${response.status}`,
            detail: text.slice(0, 200),
        };
        if (response.status === 401) {
            for (const listener of listeners) listener();
        }
        throw error;
    }

    return payload as T;
}

export function isApiError(error: unknown): error is ApiError {
    return Boolean(error && typeof error === 'object' && 'status' in error && 'code' in error);
}
