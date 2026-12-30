import { Ionicons } from '@expo/vector-icons';
import * as Battery from 'expo-battery';
import * as IntentLauncher from 'expo-intent-launcher';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useToast } from '@/components/toast';
import { AppBar, Button } from '@/components/ui';
import { Tokens as T } from '@/design/tokens';
import { useGroups } from '@/core/groups/GroupsProvider';
import { requestLocationPermissions } from '@/core/tracking';
import { useLang } from '@/i18n/LangProvider';

type Check = { ok: boolean; label: string; fixLabel: string; action: () => Promise<void> | void };

export function PermissionsScreen() {
    const { t, isRtl } = useLang();
    const { showToast } = useToast();
    const { runTrackingSupervisor } = useGroups();
    const [checking, setChecking] = useState(true);
    const [foreground, setForeground] = useState(false);
    const [background, setBackground] = useState(false);
    const [services, setServices] = useState(false);
    const [notifications, setNotifications] = useState(false);
    const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
    const [busyKey, setBusyKey] = useState<string | null>(null);

    const refresh = useCallback(async () => {
        try {
            const [fg, bg, notif, enabled, level] = await Promise.all([
                Location.getForegroundPermissionsAsync(),
                Location.getBackgroundPermissionsAsync(),
                Notifications.getPermissionsAsync(),
                Location.hasServicesEnabledAsync(),
                Battery.getBatteryLevelAsync().catch(() => -1),
            ]);
            setForeground(Boolean(fg.granted));
            setBackground(Boolean(bg.granted));
            setServices(Boolean(enabled));
            setNotifications(Boolean(notif.granted));
            setBatteryLevel(level >= 0 ? Math.round(level * 100) : null);
        } finally {
            setChecking(false);
        }
    }, []);

    useEffect(() => {
        void refresh();
        const timer = setInterval(() => void refresh(), 2000);
        return () => clearInterval(timer);
    }, [refresh]);

    const runFix = useCallback(
        async (key: string, action: () => Promise<void> | void) => {
            if (busyKey) return;
            setBusyKey(key);
            try {
                await action();
                await refresh();
                await runTrackingSupervisor(true).catch(() => undefined);
            } catch {
                showToast('error', t('action_failed'));
            } finally {
                setBusyKey(null);
            }
        },
        [busyKey, refresh, runTrackingSupervisor, showToast, t],
    );

    const openSettings = async () => {
        await Linking.openSettings();
    };

    const openBatterySettings = async () => {
        try {
            await IntentLauncher.startActivityAsync('android.settings.IGNORE_BATTERY_OPTIMIZATION_SETTINGS' as never);
        } catch {
            await Linking.openSettings();
        }
    };

    const checks: (Check & { key: string })[] = [
        {
            key: 'location',
            ok: foreground && services,
            label: foreground ? (services ? t('permission_location_ok') : t('self_service_title')) : t('permission_location_fix'),
            fixLabel: t('permission_location_fix'),
            action: async () => {
                await requestLocationPermissions();
                if (!(await Location.hasServicesEnabledAsync())) await IntentLauncher.startActivityAsync('android.settings.LOCATION_SOURCE_SETTINGS' as never);
            },
        },
        {
            key: 'background',
            ok: background,
            label: background ? t('permission_background_ok') : t('permission_background_fix'),
            fixLabel: t('permission_background_fix'),
            action: async () => {
                await Location.requestBackgroundPermissionsAsync();
            },
        },
        {
            key: 'notifications',
            ok: notifications,
            label: notifications ? t('permission_notification_ok') : t('permission_notification_fix'),
            fixLabel: t('permission_notification_fix'),
            action: async () => {
                const result = await Notifications.requestPermissionsAsync();
                if (!result.granted) await Linking.openSettings();
            },
        },
        {
            key: 'battery',
            ok: true,
            label: batteryLevel != null ? `${t('battery_section')} ${batteryLevel}%` : t('battery_ok'),
            fixLabel: t('battery_fix'),
            action: openBatterySettings,
        },
        {
            key: 'fullscreen',
            ok: true,
            label: t('fullscreen_ok'),
            fixLabel: t('fullscreen_fix'),
            action: openSettings,
        },
    ];

    const rowDir = { flexDirection: isRtl ? ('row-reverse' as const) : ('row' as const) };
    const align = { textAlign: isRtl ? ('right' as const) : ('left' as const) };

    return (
        <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
            <AppBar title={t('permissions_title')} onBack={() => router.back()} />
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <Text style={[styles.section, align]}>{t('permissions_section')}</Text>
                <View style={styles.surface}>
                    {checks.map((check, index) => (
                        <View key={check.key}>
                            <View style={[styles.row, rowDir]}>
                                <Ionicons name={check.ok ? 'checkmark-circle' : 'alert-circle'} size={24} color={check.ok ? T.colors.success : T.colors.warning} />
                                <Text style={[styles.rowLabel, align]}>{check.label}</Text>
                                {!check.ok || check.key === 'battery' || check.key === 'fullscreen' ? (
                                    <Pressable
                                        accessibilityRole="button"
                                        onPress={() => void runFix(check.key, check.action)}
                                        style={({ pressed }) => [styles.fixButton, pressed && styles.pressed]}
                                    >
                                        {busyKey === check.key ? <ActivityIndicator size="small" color={T.colors.accent} /> : <Text style={styles.fixText}>{check.fixLabel}</Text>}
                                    </Pressable>
                                ) : null}
                            </View>
                            {index < checks.length - 1 ? <View style={styles.divider} /> : null}
                        </View>
                    ))}
                </View>
                <Text style={[styles.section, align]}>{t('battery_section')}</Text>
                <View style={styles.surface}>
                    <View style={[styles.row, rowDir]}>
                        <Ionicons name="battery-half-outline" size={24} color={T.colors.muted} />
                        <View style={styles.copy}>
                            <Text style={[styles.rowLabel, align]}>{t('battery_ok')}</Text>
                            <Text style={[styles.rowSubtitle, align]}>{t('arrival_alerts_subtitle')}</Text>
                        </View>
                    </View>
                </View>
                {checking ? <ActivityIndicator color={T.colors.accent} /> : null}
                <Button label={t('permissions_refresh')} onPress={() => void refresh()} tone="secondary" icon="refresh-outline" />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: T.colors.surface },
    content: { padding: T.spacing.lg, gap: T.spacing.md, paddingBottom: T.spacing.xxxl },
    section: { color: T.colors.muted, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight, marginTop: T.spacing.sm },
    surface: { backgroundColor: T.colors.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: T.colors.line },
    row: { alignItems: 'center', gap: T.spacing.md, minHeight: 64, paddingHorizontal: T.spacing.lg, paddingVertical: T.spacing.md },
    copy: { flex: 1, gap: T.spacing.px },
    rowLabel: { flex: 1, color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
    rowSubtitle: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    fixButton: { minHeight: 40, justifyContent: 'center', paddingHorizontal: T.spacing.md, borderRadius: T.radii.sm, backgroundColor: T.colors.accentSoft },
    fixText: { color: T.colors.accentInk, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    divider: { height: 1, backgroundColor: T.colors.line, marginHorizontal: T.spacing.lg },
    pressed: { opacity: 0.75 },
});
