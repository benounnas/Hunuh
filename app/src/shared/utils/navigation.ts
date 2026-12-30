import { translate, type Lang, type TranslationKey } from '@/i18n';

export type GeoPoint = { latitude: number; longitude: number };

export type RouteManeuver = { type: string; modifier?: string };

export type RouteStep = { distance: number; name: string; maneuver: RouteManeuver };

export type WalkingRoute = {
    coordinates: [number, number][];
    distance: number;
    duration: number;
    steps: RouteStep[];
    source: 'osrm' | 'fallback';
};

export type NavigationGuidance = { title: string; subtitle: string };

const EARTH_RADIUS_M = 6371000;
const WALKING_SPEED_MPS = 1.333;
const ROUTING_ENDPOINT = 'https://routing.openstreetmap.de/routed-foot/route/v1/foot';

export function haversineMeters(a: GeoPoint, b: GeoPoint): number {
    const rad = Math.PI / 180;
    const dLat = (b.latitude - a.latitude) * rad;
    const dLng = (b.longitude - a.longitude) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(dLng / 2) ** 2;
    return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function bearingDegrees(a: GeoPoint, b: GeoPoint): number {
    const rad = Math.PI / 180;
    const y = Math.sin((b.longitude - a.longitude) * rad) * Math.cos(b.latitude * rad);
    const x = Math.cos(a.latitude * rad) * Math.sin(b.latitude * rad) - Math.sin(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.cos((b.longitude - a.longitude) * rad);
    const degrees = Math.atan2(y, x) / rad;
    return (degrees + 360) % 360;
}

const DIRECTION_KEYS: TranslationKey[] = ['nav_dir_n', 'nav_dir_ne', 'nav_dir_e', 'nav_dir_se', 'nav_dir_s', 'nav_dir_sw', 'nav_dir_w', 'nav_dir_nw'];

export function directionKey(bearing: number): TranslationKey {
    const normalized = ((bearing % 360) + 360) % 360;
    return DIRECTION_KEYS[Math.round(normalized / 45) % 8];
}

export function buildFallbackRoute(start: GeoPoint, end: GeoPoint): WalkingRoute {
    const distance = haversineMeters(start, end);
    return {
        coordinates: [
            [start.longitude, start.latitude],
            [end.longitude, end.latitude],
        ],
        distance,
        duration: distance / WALKING_SPEED_MPS,
        steps: [],
        source: 'fallback',
    };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function parseSteps(value: unknown): RouteStep[] {
    if (!Array.isArray(value)) return [];
    const steps: RouteStep[] = [];
    for (const entry of value) {
        if (!isRecord(entry)) continue;
        const distance = typeof entry.distance === 'number' && Number.isFinite(entry.distance) ? entry.distance : 0;
        const name = typeof entry.name === 'string' ? entry.name : '';
        const maneuverRaw = entry.maneuver;
        if (!isRecord(maneuverRaw) || typeof maneuverRaw.type !== 'string') continue;
        const modifier = typeof maneuverRaw.modifier === 'string' ? maneuverRaw.modifier : undefined;
        steps.push({ distance, name, maneuver: { type: maneuverRaw.type, modifier } });
    }
    return steps;
}

export function parseOsrmRoute(payload: unknown): WalkingRoute | null {
    if (!isRecord(payload) || payload.code !== 'Ok') return null;
    if (!Array.isArray(payload.routes) || payload.routes.length === 0) return null;
    const rawRoute = payload.routes[0];
    if (!isRecord(rawRoute)) return null;
    const distance = typeof rawRoute.distance === 'number' && Number.isFinite(rawRoute.distance) ? rawRoute.distance : null;
    if (distance === null) return null;
    const rawDuration = typeof rawRoute.duration === 'number' && Number.isFinite(rawRoute.duration) ? rawRoute.duration : null;
    const geometry = rawRoute.geometry;
    if (!isRecord(geometry) || geometry.type !== 'LineString' || !Array.isArray(geometry.coordinates)) return null;
    const coordinates: [number, number][] = [];
    for (const pair of geometry.coordinates) {
        if (!Array.isArray(pair) || pair.length < 2) continue;
        const [lng, lat] = pair;
        if (typeof lng !== 'number' || typeof lat !== 'number' || !Number.isFinite(lng) || !Number.isFinite(lat)) continue;
        coordinates.push([lng, lat]);
    }
    if (coordinates.length < 2) return null;
    let steps: RouteStep[] = [];
    if (Array.isArray(rawRoute.legs) && rawRoute.legs.length > 0 && isRecord(rawRoute.legs[0])) {
        steps = parseSteps(rawRoute.legs[0].steps);
    }
    return {
        coordinates,
        distance,
        duration: rawDuration ?? distance / WALKING_SPEED_MPS,
        steps,
        source: 'osrm',
    };
}

export async function fetchWalkingRoute(start: GeoPoint, end: GeoPoint, timeoutMs = 7000): Promise<WalkingRoute | null> {
    if (haversineMeters(start, end) < 8) return buildFallbackRoute(start, end);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const url =
            `${ROUTING_ENDPOINT}/${start.longitude.toFixed(6)},${start.latitude.toFixed(6)}` +
            `;${end.longitude.toFixed(6)},${end.latitude.toFixed(6)}` +
            '?overview=full&geometries=geojson&steps=true&alternatives=false';
        const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
        if (!response.ok) return null;
        const payload: unknown = await response.json();
        return parseOsrmRoute(payload);
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }
}

export function formatWalkDistance(meters: number, lang: Lang): string {
    if (!Number.isFinite(meters) || meters <= 0) return `0 ${translate(lang, 'nav_unit_m')}`;
    if (meters >= 1000) {
        const km = meters / 1000;
        const value = km >= 10 ? String(Math.round(km)) : km.toFixed(1).replace('.', lang === 'fr' ? ',' : '.');
        return `${value} ${translate(lang, 'nav_unit_km')}`;
    }
    return `${Math.round(meters)} ${translate(lang, 'nav_unit_m')}`;
}

export function formatEta(minutes: number, lang: Lang): string {
    const value = Math.max(1, Math.round(Number.isFinite(minutes) ? minutes : 1));
    if (value === 1) return translate(lang, 'nav_eta_one');
    if (value === 2) return translate(lang, 'nav_eta_two');
    if (value <= 10) return translate(lang, 'nav_eta_few', { count: value });
    return translate(lang, 'nav_eta_many', { count: value });
}

export function formatWalkDistanceLabel(route: WalkingRoute, lang: Lang): string {
    return translate(lang, 'nav_walk_distance', { distance: formatWalkDistance(route.distance, lang) });
}

export function buildGuidance(route: WalkingRoute, start: GeoPoint, end: GeoPoint, memberName: string, lang: Lang): NavigationGuidance {
    const t = (key: TranslationKey, params?: Record<string, string | number>) => translate(lang, key, params);
    if (route.distance < 15) {
        return { title: t('nav_arrived_title'), subtitle: t('nav_arrived_body', { name: memberName }) };
    }
    if (route.source === 'osrm' && route.steps.length > 0) {
        const current = route.steps[0];
        const next = route.steps[1];
        const stepDistance = Number.isFinite(current.distance) ? current.distance : route.distance;
        const title = t('nav_after_distance', { distance: formatWalkDistance(stepDistance, lang) });
        if (next) {
            if (next.maneuver.type === 'arrive') return { title, subtitle: t('nav_arrive', { name: memberName }) };
            const road = next.name.trim() || memberName;
            const modifier = (next.maneuver.modifier ?? '').toLowerCase();
            let key: TranslationKey = 'nav_continue';
            if (next.maneuver.type === 'uturn' || modifier.includes('uturn')) key = 'nav_uturn';
            else if (modifier.includes('left')) key = 'nav_turn_left';
            else if (modifier.includes('right')) key = 'nav_turn_right';
            return { title, subtitle: t(key, { road }) };
        }
        const road = current.name.trim() || memberName;
        return { title: t('nav_after_distance', { distance: formatWalkDistance(route.distance, lang) }), subtitle: t('nav_continue', { road }) };
    }
    const direction = t(directionKey(bearingDegrees(start, end)));
    return {
        title: t('nav_after_distance', { distance: formatWalkDistance(route.distance, lang) }),
        subtitle: t('nav_head_direction', { direction, name: memberName }),
    };
}

export function routeBounds(points: GeoPoint[]): [number, number, number, number] {
    const valid = points.filter((point) => Number.isFinite(point.latitude) && Number.isFinite(point.longitude));
    if (valid.length === 0) return [39.8262, 21.4225, 39.8262, 21.4225];
    const lats = valid.map((point) => point.latitude);
    const lngs = valid.map((point) => point.longitude);
    let south = Math.min(...lats);
    let north = Math.max(...lats);
    let west = Math.min(...lngs);
    let east = Math.max(...lngs);
    const minLatSpan = 0.0022;
    const minLngSpan = 0.0026;
    if (north - south < minLatSpan) {
        const mid = (north + south) / 2;
        south = mid - minLatSpan / 2;
        north = mid + minLatSpan / 2;
    }
    if (east - west < minLngSpan) {
        const mid = (east + west) / 2;
        west = mid - minLngSpan / 2;
        east = mid + minLngSpan / 2;
    }
    return [west, south, east, north];
}
