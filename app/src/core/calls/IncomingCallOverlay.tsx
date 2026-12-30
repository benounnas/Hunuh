import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useToast } from '@/components/toast';
import { Tokens as T } from '@/design/tokens';
import { acceptCall, declineCall } from '@/shared/api/hunah';
import { useCall } from '@/core/calls/CallProvider';
import { dismissNativeIncoming, startNativeRinging, stopNativeRinging } from '@/core/calls/nativeCalls';
import { useLang } from '@/i18n/LangProvider';
import { nameInitial } from '@/shared/utils/format';

export function IncomingCallOverlay() {
    const insets = useSafeAreaInsets();
    const { incoming, dismissIncoming } = useCall();
    const { t, errorText, isRtl } = useLang();
    const { showToast } = useToast();
    const [busy, setBusy] = useState<'accept' | 'decline' | null>(null);

    const incomingCallId = incoming?.callId ?? null;

    useEffect(() => {
        if (!incomingCallId) return;
        startNativeRinging();
        const timer = setTimeout(() => {
            void declineCall(incomingCallId).catch(() => undefined);
            dismissNativeIncoming(incomingCallId);
            dismissIncoming();
        }, 45000);
        return () => {
            clearTimeout(timer);
            stopNativeRinging();
        };
    }, [dismissIncoming, incomingCallId]);

    const accept = useCallback(async () => {
        if (!incoming || busy) return;
        setBusy('accept');
        stopNativeRinging();
        try {
            await acceptCall(incoming.callId);
            const callId = incoming.callId;
            dismissNativeIncoming(callId);
            dismissIncoming();
            router.push({ pathname: '/call/[id]', params: { id: callId } });
        } catch (caught) {
            showToast('error', errorText(caught));
            dismissNativeIncoming(incoming.callId);
            dismissIncoming();
        } finally {
            setBusy(null);
        }
    }, [busy, dismissIncoming, errorText, incoming, showToast]);

    const decline = useCallback(async () => {
        if (!incoming || busy) return;
        setBusy('decline');
        stopNativeRinging();
        try {
            dismissNativeIncoming(incoming.callId);
            await declineCall(incoming.callId).catch(() => undefined);
            dismissIncoming();
        } finally {
            setBusy(null);
        }
    }, [busy, dismissIncoming, incoming]);

    if (!incoming) return null;

    return (
        <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={() => void decline()}>
            <View style={[styles.root, { paddingTop: insets.top + T.spacing.xxxl, paddingBottom: insets.bottom + T.spacing.xxxl }]}>
                <StatusBar style="light" />
                <View style={styles.top}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{nameInitial(incoming.callerName)}</Text>
                    </View>
                    <Text style={styles.name}>{incoming.callerName}</Text>
                    <Text style={styles.kind}>{incoming.video ? t('call_incoming_video') : t('call_incoming_voice')}</Text>
                    <View style={[styles.statusRow, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
                        <Ionicons name="call-outline" size={18} color={T.colors.onPrimarySoft} />
                        <Text style={styles.status}>{t('call_incoming')}</Text>
                    </View>
                </View>
                <View style={[styles.actions, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
                    <View style={styles.actionCol}>
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={t('call_decline')}
                            onPress={() => void decline()}
                            disabled={busy !== null}
                            style={({ pressed }) => [styles.circle, styles.decline, pressed && styles.pressed]}
                        >
                            {busy === 'decline' ? <ActivityIndicator color={T.colors.white} /> : <Ionicons name="call" size={28} color={T.colors.white} style={styles.declineIcon} />}
                        </Pressable>
                        <Text style={styles.actionLabel}>{t('call_decline')}</Text>
                    </View>
                    <View style={styles.actionCol}>
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={t('call_accept')}
                            onPress={() => void accept()}
                            disabled={busy !== null}
                            style={({ pressed }) => [styles.circle, styles.accept, pressed && styles.pressed]}
                        >
                            {busy === 'accept' ? <ActivityIndicator color={T.colors.white} /> : <Ionicons name="call" size={28} color={T.colors.white} />}
                        </Pressable>
                        <Text style={styles.actionLabel}>{t('call_accept')}</Text>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: T.colors.ink, paddingHorizontal: T.spacing.xl, justifyContent: 'space-between' },
    top: { alignItems: 'center', gap: T.spacing.md },
    avatar: { width: 112, height: 112, borderRadius: T.radii.full, backgroundColor: T.colors.accent, alignItems: 'center', justifyContent: 'center', marginBottom: T.spacing.sm },
    avatarText: { color: T.colors.white, fontFamily: T.fonts.bold, fontSize: 44, lineHeight: 56 },
    name: { color: T.colors.white, fontFamily: T.fonts.bold, fontSize: T.typography.heading.fontSize, lineHeight: T.typography.heading.lineHeight, textAlign: 'center' },
    kind: { color: T.colors.white, fontFamily: T.fonts.medium, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight, textAlign: 'center' },
    statusRow: { flexDirection: 'row', alignItems: 'center', gap: T.spacing.xs },
    status: { color: T.colors.onPrimarySoft, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    actions: { justifyContent: 'space-around', alignItems: 'center' },
    actionCol: { alignItems: 'center', gap: T.spacing.sm },
    circle: { width: 72, height: 72, borderRadius: T.radii.full, alignItems: 'center', justifyContent: 'center', boxShadow: T.shadows.shadowLg },
    accept: { backgroundColor: T.colors.success },
    decline: { backgroundColor: T.colors.danger },
    declineIcon: { transform: [{ rotate: '135deg' }] },
    pressed: { opacity: 0.8 },
    actionLabel: { color: T.colors.white, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
});
