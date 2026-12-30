import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { secure } from '@/core/secure';
import { updatePushToken } from '@/shared/api/hunah';

export const DEFAULT_CHANNEL = 'hunah_default';
export const CALL_CHANNEL = 'hunah_calls';

export function deviceLabel(): string {
    const model = Device.modelName ?? Device.deviceName;
    return model && model.length > 0 ? String(model) : 'Android';
}

export function configureNotificationHandler() {
    try {
        Notifications.setNotificationHandler({
            handleNotification: async () => ({
                shouldShowBanner: true,
                shouldShowList: true,
                shouldPlaySound: true,
                shouldSetBadge: false,
            }),
        });
    } catch {
        // Foreground presentation handler is unavailable on some platforms.
    }
}

export async function ensureNotificationChannels() {
    if (Platform.OS !== 'android') return;
    try {
        await Notifications.setNotificationChannelAsync(DEFAULT_CHANNEL, {
            name: 'تنبيهات هنا',
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#276EF1',
            sound: 'default',
            enableVibrate: true,
            lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        });
        await Notifications.setNotificationChannelAsync(CALL_CHANNEL, {
            name: 'مكالمات هنا',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 600, 400, 600],
            lightColor: '#276EF1',
            sound: 'default',
            enableVibrate: true,
            lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
            bypassDnd: true,
        });
    } catch {
        // Channels are best effort.
    }
}

export async function syncPushRegistration(lang: string): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    try {
        if (Platform.OS === 'android') {
            await ensureNotificationChannels();
            const current = await Notifications.getPermissionsAsync();
            if (!current.granted) {
                const requested = await Notifications.requestPermissionsAsync();
                if (!requested.granted) return false;
            }
        } else {
            const current = await Notifications.getPermissionsAsync();
            if (!current.granted) {
                const requested = await Notifications.requestPermissionsAsync();
                if (!requested.granted) return false;
            }
        }
        const deviceToken = await Notifications.getDevicePushTokenAsync();
        const token = typeof deviceToken.data === 'string' ? deviceToken.data : String(deviceToken.data ?? '');
        if (!token) return false;
        await updatePushToken({ token, locale: lang, device_name: deviceLabel() });
        return true;
    } catch {
        return false;
    }
}

export function pushTokenRefresh(callback: (token: string) => void) {
    return Notifications.addPushTokenListener((next) => {
        const token = typeof next.data === 'string' ? next.data : String(next.data ?? '');
        if (token) callback(token);
    });
}

export type PushAction =
    | { type: 'incoming_call'; callId: string; callerId?: number; callerName?: string; video: boolean }
    | { type: 'voice_note'; noteId: string; senderId?: number; senderName?: string }
    | { type: 'live_view'; boostUntil?: number; viewerName?: string }
    | { type: 'member_state'; userId?: number; state?: string }
    | { type: 'call_cancelled'; callId?: string };

export function parsePushData(data: Record<string, unknown> | undefined | null): PushAction | null {
    if (!data) return null;
    const type = String(data.type ?? '');
    if (type === 'incoming_call' && data.call_id) {
        return {
            type: 'incoming_call',
            callId: String(data.call_id),
            callerId: data.caller_id ? Number(data.caller_id) : undefined,
            callerName: typeof data.caller_name === 'string' ? data.caller_name : undefined,
            video: String(data.video ?? '0') === '1',
        };
    }
    if (type === 'call_cancelled') {
        return { type: 'call_cancelled', callId: data.call_id ? String(data.call_id) : undefined };
    }
    if (type === 'voice_note' && data.note_id) {
        return {
            type: 'voice_note',
            noteId: String(data.note_id),
            senderId: data.sender_id ? Number(data.sender_id) : undefined,
            senderName: typeof data.sender_name === 'string' ? data.sender_name : undefined,
        };
    }
    if (type === 'live_view') {
        const boostUntil = data.boost_until ? Number(data.boost_until) : undefined;
        if (boostUntil && boostUntil > Date.now()) void secure.setBoostUntil(boostUntil);
        return {
            type: 'live_view',
            boostUntil,
            viewerName: typeof data.viewer_name === 'string' ? data.viewer_name : undefined,
        };
    }
    if (type === 'member_state') {
        return {
            type: 'member_state',
            userId: data.user_id ? Number(data.user_id) : undefined,
            state: typeof data.state === 'string' ? data.state : undefined,
        };
    }
    return null;
}

export function subscribePushActions(handler: (action: PushAction) => void) {
    const received = Notifications.addNotificationReceivedListener((notification) => {
        const action = parsePushData(notification.request.content.data as Record<string, unknown>);
        if (action) handler(action);
    });
    const responded = Notifications.addNotificationResponseReceivedListener((response) => {
        const action = parsePushData(response.notification.request.content.data as Record<string, unknown>);
        if (action) handler(action);
    });
    return () => {
        received.remove();
        responded.remove();
    };
}
