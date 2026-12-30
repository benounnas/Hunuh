import { requireOptionalNativeModule } from 'expo-modules-core';
import { Platform } from 'react-native';

import { secure } from '@/core/secure';
import { fetchVpnConfig } from '@/shared/api/hunah';

export type VpnState = 'on' | 'off' | 'connecting' | 'checking' | 'consent_required' | 'unavailable' | 'error';
export type VpnStats = { rx: number; tx: number; connected: boolean };

type VpnNativeModule = {
    connect(name: string, config: string): Promise<boolean>;
    disconnect(): Promise<boolean>;
    getStatus(): Promise<{ connected: boolean; rx: number; tx: number }>;
};

let cachedModule: VpnNativeModule | null | undefined;

function nativeVpn(): VpnNativeModule | null {
    if (Platform.OS !== 'android') return null;
    if (cachedModule !== undefined) return cachedModule;
    try {
        const module = requireOptionalNativeModule<VpnNativeModule>('HunahVpn');
        cachedModule = module && typeof module.connect === 'function' ? module : null;
    } catch {
        cachedModule = null;
    }
    return cachedModule;
}

export function isVpnAvailable(): boolean {
    return Boolean(nativeVpn());
}

export async function readVpnStatus(): Promise<VpnStats> {
    const vpn = nativeVpn();
    if (!vpn) return { rx: 0, tx: 0, connected: false };
    try {
        const status = await vpn.getStatus();
        return {
            connected: Boolean(status.connected),
            rx: Number(status.rx ?? 0),
            tx: Number(status.tx ?? 0),
        };
    } catch {
        return { rx: 0, tx: 0, connected: false };
    }
}

export async function ensureVpnState(): Promise<VpnState> {
    const vpn = nativeVpn();
    if (!vpn) return 'unavailable';
    const status = await readVpnStatus();
    if (status.connected) {
        await secure.setVpnEnabled(true);
        return 'on';
    }
    return 'off';
}

export async function enableVpn(): Promise<VpnState> {
    const vpn = nativeVpn();
    if (!vpn) return 'unavailable';
    try {
        let name = 'Hunah';
        let config = await secure.getVpnConfig();
        if (!config) {
            const payload = await fetchVpnConfig();
            name = payload.name || name;
            config = payload.config;
            await secure.setVpnConfig(config);
        }
        try {
            await vpn.connect(name, config);
            await secure.setVpnEnabled(true);
            return 'on';
        } catch (caught) {
            const code = caught && typeof caught === 'object' && 'code' in caught ? String((caught as { code?: string }).code ?? '') : '';
            if (code === 'consent_required') return 'consent_required';
            if (code === 'no_vpn_peer') return 'unavailable';
            // Stored config may be stale. Fetch a fresh peer once and retry.
            const payload = await fetchVpnConfig();
            await secure.setVpnConfig(payload.config);
            try {
                await vpn.connect(payload.name || name, payload.config);
                await secure.setVpnEnabled(true);
                return 'on';
            } catch (retryCaught) {
                const retryCode = retryCaught && typeof retryCaught === 'object' && 'code' in retryCaught ? String((retryCaught as { code?: string }).code ?? '') : '';
                if (retryCode === 'consent_required') return 'consent_required';
                return 'error';
            }
        }
    } catch (caught) {
        const code = caught && typeof caught === 'object' && 'code' in caught ? String((caught as { code?: string }).code ?? '') : '';
        if (code === 'no_vpn_peer') return 'unavailable';
        if (code === 'network' || code === 'timeout') return 'error';
        return 'error';
    }
}

export async function disableVpn(): Promise<VpnState> {
    const vpn = nativeVpn();
    await secure.setVpnEnabled(false);
    if (!vpn) return 'unavailable';
    try {
        await vpn.disconnect();
        return 'off';
    } catch {
        return 'error';
    }
}

export async function clearVpnConfig(): Promise<void> {
    await secure.setVpnConfig(null);
    await secure.setVpnEnabled(false);
}
