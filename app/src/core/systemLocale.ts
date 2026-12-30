import { requireOptionalNativeModule } from 'expo-modules-core';
import { Platform } from 'react-native';

import type { Lang } from '@/i18n';

type LocaleNativeModule = {
    applyLocale(language: string): Promise<boolean>;
};

let cached: LocaleNativeModule | null | undefined;

function nativeLocale(): LocaleNativeModule | null {
    if (Platform.OS !== 'android') return null;
    if (cached !== undefined) return cached;
    try {
        const module = requireOptionalNativeModule<LocaleNativeModule>('HunahCalls');
        cached = module && typeof module.applyLocale === 'function' ? module : null;
    } catch {
        cached = null;
    }
    return cached;
}

/**
 * Sync the Android per-app language (Android 13+) with the app language.
 * This makes system-rendered surfaces such as notifications follow the app RTL direction.
 */
export function syncSystemLocale(lang: Lang) {
    const module = nativeLocale();
    if (!module) return;
    void module.applyLocale(lang).catch(() => undefined);
}
