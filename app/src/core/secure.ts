import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const PREFIX = 'hunah.';

async function setItem(key: string, value: string | null) {
    const fullKey = PREFIX + key;
    if (Platform.OS === 'web') {
        if (typeof window !== 'undefined') {
            if (value === null) window.localStorage.removeItem(fullKey);
            else window.localStorage.setItem(fullKey, value);
        }
        return;
    }
    if (value === null) await SecureStore.deleteItemAsync(fullKey);
    else await SecureStore.setItemAsync(fullKey, value);
}

async function getItem(key: string): Promise<string | null> {
    const fullKey = PREFIX + key;
    if (Platform.OS === 'web') {
        return typeof window !== 'undefined' ? window.localStorage.getItem(fullKey) : null;
    }
    try {
        return await SecureStore.getItemAsync(fullKey);
    } catch {
        return null;
    }
}

export const secure = {
    getToken: () => getItem('token'),
    setToken: (value: string | null) => setItem('token', value),
    getUser: () => getItem('user'),
    setUser: (value: string | null) => setItem('user', value),
    getLang: () => getItem('lang'),
    setLang: (value: string | null) => setItem('lang', value),
    getGroupId: () => getItem('group'),
    setGroupId: (value: string | null) => setItem('group', value),
    getVpnConfig: () => getItem('vpn_config'),
    setVpnConfig: (value: string | null) => setItem('vpn_config', value),
    getVpnEnabled: () => getItem('vpn_enabled'),
    setVpnEnabled: (value: boolean) => setItem('vpn_enabled', value ? '1' : '0'),
    getBoostUntil: () => getItem('boost_until'),
    setBoostUntil: (value: number | null) => setItem('boost_until', value == null ? null : String(value)),
    getGuideChecks: () => getItem('guide_checks'),
    setGuideChecks: (value: string | null) => setItem('guide_checks', value),
    getOfflineDone: () => getItem('offline_done'),
    setOfflineDone: (value: string | null) => setItem('offline_done', value),
    getAlertsEnabled: () => getItem('alerts_enabled'),
    setAlertsEnabled: (value: boolean) => setItem('alerts_enabled', value ? '1' : '0'),
    getGroupPins: async (): Promise<Record<string, string>> => {
        const raw = await getItem('group_pins');
        if (!raw) return {};
        try {
            const parsed = JSON.parse(raw) as Record<string, string>;
            return parsed && typeof parsed === 'object' ? parsed : {};
        } catch {
            return {};
        }
    },
    rememberGroupPin: async (groupId: number, pin: string) => {
        const pins = await secure.getGroupPins();
        pins[String(groupId)] = pin;
        await setItem('group_pins', JSON.stringify(pins));
    },
    deleteAccountData: async () => {
        await Promise.all([
            setItem('token', null),
            setItem('user', null),
            setItem('group', null),
            setItem('vpn_config', null),
            setItem('vpn_enabled', null),
            setItem('boost_until', null),
        ]);
    },
};
