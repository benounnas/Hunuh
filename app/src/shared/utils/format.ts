import type { TranslationKey } from '@/i18n';

export function formatClock(iso: string | null | undefined): string {
    if (!iso) return '-';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '-';
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
}

export function formatRelative(
    iso: string | null | undefined,
    t: (key: TranslationKey, params?: Record<string, string | number>) => string,
): string {
    if (!iso) return t('time_now');
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return t('time_now');
    const diffMs = Math.max(0, Date.now() - date.getTime());
    const minutes = Math.floor(diffMs / 60000);
    if (minutes < 1) return t('time_now');
    if (minutes === 1) return t('time_minute');
    if (minutes === 2) return t('time_2min');
    if (minutes < 60) return t('time_minutes', { count: minutes });
    const hours = Math.floor(minutes / 60);
    if (hours === 1) return t('time_hour');
    return t('time_hours', { count: hours });
}

const STATUS_KEYS: Record<string, TranslationKey> = {
    live: 'status_live',
    paused: 'status_paused',
    hidden: 'status_hidden',
    permission_off: 'status_permission_off',
    service_off: 'status_service_off',
    offline: 'status_offline',
};

export function statusKey(status: string): TranslationKey {
    return STATUS_KEYS[status] ?? 'status_offline';
}

export function statusSinceLabel(
    status: string,
    statusAt: string | null,
    lastSeenAt: string | null,
    t: (key: TranslationKey, params?: Record<string, string | number>) => string,
): string {
    if (status === 'live') return t('update_now');
    const iso = statusAt ?? lastSeenAt;
    if (!iso) return '';
    return formatRelative(iso, t);
}

const ARABIC_DIACRITICS = /[\u064B-\u065F\u0670\u0640]/g;
const HONORIFICS = new Set([
    'الحاج',
    'الحاجة',
    'الحج',
    'الشيخ',
    'الشيخة',
    'الأستاذ',
    'الأستاذة',
    'الاستاذ',
    'الاستاذة',
    'الدكتور',
    'الدكتورة',
    'السيد',
    'السيدة',
    'الآنسة',
    'الانسة',
    'العم',
    'العمة',
    'الخال',
    'الخالة',
]);

export function nameInitial(name: string): string {
    const clean = name.trim();
    if (!clean) return '?';
    const tokens = clean.split(/\s+/).filter(Boolean);
    let token = tokens.find((part) => !HONORIFICS.has(part)) ?? tokens[0];
    token = token.replace(ARABIC_DIACRITICS, '');
    if (token.startsWith('ال') && token.length > 2) token = token.slice(2);
    const first = Array.from(token)[0] ?? Array.from(clean)[0] ?? '?';
    return first.toUpperCase();
}

export function formatBytes(bytes: number): string {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
}

export function formatDuration(ms: number): string {
    const seconds = Math.max(1, Math.round(ms / 1000));
    return `${seconds}s`;
}

export function formatVoiceDuration(ms: number): string {
    const seconds = Math.max(0, Math.round(ms / 1000));
    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;
    return `${minutes}:${String(rest).padStart(2, '0')}`;
}

export function normalizeArabic(value: string): string {
    return value
        .trim()
        .toLowerCase()
        .replace(ARABIC_DIACRITICS, '')
        .replace(/[أإآ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه');
}
