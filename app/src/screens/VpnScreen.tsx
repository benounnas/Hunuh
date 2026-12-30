import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useToast } from '@/components/toast';
import { Tokens as T } from '@/design/tokens';
import {
    disableVpn,
    enableVpn,
    ensureVpnState,
    readVpnStatus,
    type VpnState,
    type VpnStats,
} from '@/core/vpn';
import { useLang } from '@/i18n/LangProvider';
import { formatBytes } from '@/shared/utils/format';

export function VpnScreen() {
    const insets = useSafeAreaInsets();
    const { t, isRtl } = useLang();
    const { showToast } = useToast();
    const [state, setState] = useState<VpnState>('checking');
    const [busy, setBusy] = useState(false);
    const [stats, setStats] = useState<VpnStats>({ rx: 0, tx: 0, connected: false });

    useEffect(() => {
        let active = true;
        void (async () => {
            const next = await ensureVpnState();
            if (active) setState(next);
            const nextStats = await readVpnStatus();
            if (active) setStats(nextStats);
        })();
        const appSub = AppState.addEventListener('change', (next) => {
            if (next === 'active') {
                void ensureVpnState().then((value) => {
                    if (active) setState((current) => (current === 'connecting' ? current : value));
                });
            }
        });
        return () => {
            active = false;
            appSub.remove();
        };
    }, []);

    useEffect(() => {
        if (state !== 'on') return;
        let active = true;
        const read = () => {
            void readVpnStatus().then((next) => {
                if (active) {
                    setStats(next);
                    if (!next.connected) setState('off');
                }
            });
        };
        read();
        const timer = setInterval(read, 1500);
        return () => {
            active = false;
            clearInterval(timer);
        };
    }, [state]);

    const toggle = useCallback(async () => {
        if (busy || state === 'checking') return;
        setBusy(true);
        try {
            if (state === 'on') {
                const next = await disableVpn();
                setState(next === 'error' ? 'on' : next);
                setStats({ rx: 0, tx: 0, connected: false });
                if (next === 'error') showToast('error', t('vpn_error'));
            } else {
                setState('connecting');
                const next = await enableVpn();
                setState(next);
                if (next === 'consent_required') showToast('warning', t('vpn_consent_required'));
                else if (next === 'unavailable') showToast('error', t('vpn_no_peer'));
                else if (next === 'error') showToast('error', t('vpn_error'));
                else if (next === 'on') {
                    const nextStats = await readVpnStatus();
                    setStats(nextStats);
                }
            }
        } finally {
            setBusy(false);
        }
    }, [busy, showToast, state, t]);

    const connected = state === 'on';
    const connecting = state === 'connecting' || state === 'checking';
    const title = connected
        ? t('vpn_connected_title')
        : connecting
          ? t('vpn_connecting')
          : state === 'unavailable'
            ? t('vpn_unavailable')
            : state === 'error'
              ? t('vpn_error')
              : t('vpn_off_title');
    const subtitle = connected
        ? t('vpn_connected_subtitle')
        : connecting
          ? t('vpn_checking')
          : state === 'unavailable'
            ? t('vpn_no_peer')
            : state === 'error'
              ? t('vpn_error')
              : t('vpn_off_subtitle');
    const hint = connected ? t('vpn_press_stop') : connecting ? '' : t('vpn_press_start');
    const rowDir = { flexDirection: isRtl ? ('row-reverse' as const) : ('row' as const) };
    const align = { textAlign: isRtl ? ('right' as const) : ('left' as const) };

    return (
        <View style={styles.root}>
            <ScrollView
                contentContainerStyle={[styles.content, { paddingTop: insets.top + T.spacing.xl }]}
                showsVerticalScrollIndicator={false}
            >
                <Text style={[styles.heading, align]}>VPN</Text>

                <View style={styles.hero}>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={t('vpn_title')}
                        accessibilityState={{ busy: busy || connecting, checked: connected }}
                        disabled={busy || state === 'checking' || state === 'unavailable'}
                        onPress={() => void toggle()}
                        style={({ pressed }) => [
                            styles.outerRing,
                            { backgroundColor: connected ? T.colors.successSoft : connecting ? T.colors.accentSoft : T.colors.surfaceMuted },
                            pressed && styles.pressed,
                        ]}
                    >
                        <View style={styles.middleRing}>
                            <View
                                style={[
                                    styles.powerCircle,
                                    { backgroundColor: connected ? T.colors.success : connecting ? T.colors.accent : state === 'unavailable' ? T.colors.surfacePressed : T.colors.ink },
                                ]}
                            >
                                {busy || connecting ? (
                                    <ActivityIndicator size="large" color={T.colors.white} />
                                ) : (
                                    <Ionicons name="power" size={48} color={T.colors.white} />
                                )}
                            </View>
                        </View>
                    </Pressable>
                    <Text style={[styles.title, { color: connected ? T.colors.success : T.colors.ink }]}>{title}</Text>
                    <Text style={styles.subtitle}>{subtitle}</Text>
                    {hint ? <Text style={styles.hint}>{hint}</Text> : null}
                </View>

                <View style={styles.statsCard}>
                    <View style={[styles.statsRow, rowDir]}>
                        <View style={styles.statCell}>
                            <View style={[styles.statHead, rowDir]}>
                                <Ionicons name="arrow-up-outline" size={16} color={T.colors.success} />
                                <Text style={styles.statLabel}>{t('vpn_receive_label')}</Text>
                            </View>
                            <Text style={[styles.statValue, align]}>{formatBytes(stats.rx)}</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statCell}>
                            <View style={[styles.statHead, rowDir]}>
                                <Ionicons name="arrow-down-outline" size={16} color={T.colors.warning} />
                                <Text style={styles.statLabel}>{t('vpn_send_label')}</Text>
                            </View>
                            <Text style={[styles.statValue, align]}>{formatBytes(stats.tx)}</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: T.colors.surface },
    content: { flexGrow: 1, paddingBottom: T.spacing.xl, gap: T.spacing.xxl },
    heading: { color: T.colors.ink, fontFamily: T.fonts.bold, fontSize: T.typography.heading.fontSize, lineHeight: T.typography.heading.lineHeight, paddingHorizontal: T.spacing.xl },
    hero: { alignItems: 'center', gap: T.spacing.md, paddingHorizontal: T.spacing.xl },
    outerRing: { width: 224, height: 224, borderRadius: T.radii.full, alignItems: 'center', justifyContent: 'center' },
    middleRing: { width: 184, height: 184, borderRadius: T.radii.full, alignItems: 'center', justifyContent: 'center' },
    powerCircle: { width: 112, height: 112, borderRadius: T.radii.full, alignItems: 'center', justifyContent: 'center', boxShadow: T.shadows.shadowLg },
    pressed: { opacity: 0.85 },
    title: { fontFamily: T.fonts.bold, fontSize: T.typography.wordmark.fontSize, lineHeight: T.typography.wordmark.lineHeight, textAlign: 'center' },
    subtitle: { color: T.colors.inkSoft, fontFamily: T.fonts.regular, fontSize: T.typography.body.fontSize, lineHeight: T.typography.body.lineHeight, textAlign: 'center', maxWidth: 300 },
    hint: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight, textAlign: 'center' },
    statsCard: { marginTop: 'auto', paddingHorizontal: T.spacing.xl },
    statsRow: { alignItems: 'stretch', justifyContent: 'space-around', borderTopWidth: 1, borderBottomWidth: 1, borderColor: T.colors.line, paddingVertical: T.spacing.lg },
    statCell: { flex: 1, gap: T.spacing.xs, alignItems: 'flex-end', paddingHorizontal: T.spacing.md },
    statHead: { alignItems: 'center', gap: T.spacing.xs },
    statLabel: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    statValue: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight, width: '100%' },
    statDivider: { width: 1, backgroundColor: T.colors.line },
});
