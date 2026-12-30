import type { TranslationKey } from '@/i18n';

export type City = 'mecca' | 'medina';

export type GuidePlace = {
    id: string;
    city: City;
    nameKey: TranslationKey;
    descKey: TranslationKey;
    latitude: number;
    longitude: number;
};

export type GuideStep = {
    id: string;
    city: City;
    titleKey: TranslationKey;
    bodyKey: TranslationKey;
};

export const MECCA_CENTER = { latitude: 21.4225, longitude: 39.8262 };
export const MEDINA_CENTER = { latitude: 24.4672, longitude: 39.6111 };

export function detectCity(latitude: number, longitude: number): City | null {
    const distance = (a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) => {
        const rad = Math.PI / 180;
        const dLat = (b.latitude - a.latitude) * rad;
        const dLng = (b.longitude - a.longitude) * rad;
        const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(dLng / 2) ** 2;
        return 6371 * 2 * Math.asin(Math.sqrt(h));
    };
    const mecca = distance({ latitude, longitude }, MECCA_CENTER);
    const medina = distance({ latitude, longitude }, MEDINA_CENTER);
    if (mecca <= medina && mecca <= 80) return 'mecca';
    if (medina < mecca && medina <= 80) return 'medina';
    return null;
}

export const GUIDE_PLACES: GuidePlace[] = [
    { id: 'miqat-dhul-hulaifah', city: 'medina', nameKey: 'place_miqat_dhul', descKey: 'place_ihram_note', latitude: 24.4526, longitude: 39.6111 },
    { id: 'miqat-qarn', city: 'mecca', nameKey: 'place_miqat_qarn', descKey: 'place_ihram_note', latitude: 21.64, longitude: 40.43 },
    { id: 'miqat-yalamlam', city: 'mecca', nameKey: 'place_miqat_yalamlam', descKey: 'place_ihram_note', latitude: 20.53, longitude: 40.33 },
    { id: 'miqat-juhfah', city: 'mecca', nameKey: 'place_miqat_juhfah', descKey: 'place_ihram_note', latitude: 22.7, longitude: 39.09 },
    { id: 'haram', city: 'mecca', nameKey: 'place_haram', descKey: 'place_haram_desc', latitude: 21.4225, longitude: 39.8262 },
    { id: 'kaaba', city: 'mecca', nameKey: 'place_kaaba', descKey: 'place_kaaba_desc', latitude: 21.42249, longitude: 39.82621 },
    { id: 'safa', city: 'mecca', nameKey: 'place_safa', descKey: 'place_safa_desc', latitude: 21.4222, longitude: 39.8277 },
    { id: 'mina', city: 'mecca', nameKey: 'place_mina', descKey: 'place_mina_desc', latitude: 21.4133, longitude: 39.8878 },
    { id: 'muzdalifah', city: 'mecca', nameKey: 'place_muzdalifah', descKey: 'place_muzdalifah_desc', latitude: 21.3774, longitude: 39.9363 },
    { id: 'arafat', city: 'mecca', nameKey: 'place_arafat', descKey: 'place_arafat_desc', latitude: 21.3549, longitude: 39.9841 },
    { id: 'jamarat', city: 'mecca', nameKey: 'place_jamarat', descKey: 'place_jamarat_desc', latitude: 21.4214, longitude: 39.8726 },
    { id: 'nabawi', city: 'medina', nameKey: 'place_nabawi', descKey: 'place_nabawi_desc', latitude: 24.4672, longitude: 39.6111 },
    { id: 'rawda', city: 'medina', nameKey: 'place_rawda', descKey: 'place_rawda_desc', latitude: 24.4677, longitude: 39.6108 },
    { id: 'quba', city: 'medina', nameKey: 'place_quba', descKey: 'place_quba_desc', latitude: 24.4392, longitude: 39.6172 },
    { id: 'uhud', city: 'medina', nameKey: 'place_uhud', descKey: 'place_uhud_desc', latitude: 24.5066, longitude: 39.6136 },
    { id: 'baqi', city: 'medina', nameKey: 'place_baqi', descKey: 'place_baqi_desc', latitude: 24.4671, longitude: 39.6133 },
];

export const UMRAH_STEPS: GuideStep[] = [
    { id: 'ihram', city: 'mecca', titleKey: 'step_ihram_title', bodyKey: 'step_ihram_body' },
    { id: 'tawaf', city: 'mecca', titleKey: 'step_tawaf_title', bodyKey: 'step_tawaf_body' },
    { id: 'prayer', city: 'mecca', titleKey: 'step_prayer_title', bodyKey: 'step_prayer_body' },
    { id: 'sai', city: 'mecca', titleKey: 'step_sai_title', bodyKey: 'step_sai_body' },
    { id: 'halq', city: 'mecca', titleKey: 'step_halq_title', bodyKey: 'step_halq_body' },
    { id: 'medina', city: 'medina', titleKey: 'step_medina_title', bodyKey: 'step_medina_body' },
];

export const OFFLINE_PACKS: {
    id: string;
    labelKey: TranslationKey;
    bounds: [number, number, number, number];
    minZoom: number;
    maxZoom: number;
}[] = [
    { id: 'mecca-region', labelKey: 'offline_pack_mecca_region', bounds: [38.0, 19.95, 41.55, 22.9], minZoom: 5, maxZoom: 11 },
    { id: 'medina-region', labelKey: 'offline_pack_medina_region', bounds: [38.0, 23.0, 41.55, 25.95], minZoom: 5, maxZoom: 11 },
    { id: 'mecca-city', labelKey: 'offline_pack_mecca_city', bounds: [39.62, 21.25, 40.02, 21.62], minZoom: 11, maxZoom: 14 },
    { id: 'medina-city', labelKey: 'offline_pack_medina_city', bounds: [39.42, 24.3, 39.82, 24.64], minZoom: 11, maxZoom: 14 },
];

export function googleMapsUrl(latitude: number, longitude: number): string {
    return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
}
