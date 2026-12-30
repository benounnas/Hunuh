import { requireOptionalNativeModule } from 'expo-modules-core';
import { Platform } from 'react-native';

type NativeCallsModule = {
    syncSession(token: string | null, apiBase: string): Promise<boolean>;
    startRinging(): Promise<boolean>;
    stopRinging(): Promise<boolean>;
    dismissIncoming(callId: string): Promise<boolean>;
    setProximityScreenOff(enabled: boolean): Promise<boolean>;
    setCallActive(active: boolean): Promise<boolean>;
};

let cached: NativeCallsModule | null | undefined;

function nativeCalls(): NativeCallsModule | null {
    if (Platform.OS !== 'android') return null;
    if (cached !== undefined) return cached;
    try {
        const module = requireOptionalNativeModule<NativeCallsModule>('HunahCalls');
        cached = module && typeof module.startRinging === 'function' ? module : null;
    } catch {
        cached = null;
    }
    return cached;
}

export function syncNativeCallSession(token: string | null, apiBase: string) {
    const module = nativeCalls();
    if (!module) return;
    void module.syncSession(token, apiBase).catch(() => undefined);
}

export function startNativeRinging() {
    const module = nativeCalls();
    if (!module) return;
    void module.startRinging().catch(() => undefined);
}

export function stopNativeRinging() {
    const module = nativeCalls();
    if (!module) return;
    void module.stopRinging().catch(() => undefined);
}

export function dismissNativeIncoming(callId: string) {
    const module = nativeCalls();
    if (!module) return;
    void module.dismissIncoming(callId).catch(() => undefined);
}

export function setNativeProximityScreenOff(enabled: boolean) {
    const module = nativeCalls();
    if (!module) return;
    void module.setProximityScreenOff(enabled).catch(() => undefined);
}

export function setNativeCallActive(active: boolean) {
    const module = nativeCalls();
    if (!module) return;
    void module.setCallActive(active).catch(() => undefined);
}
