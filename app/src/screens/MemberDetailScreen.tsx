import { Ionicons, type Ionicons as IoniconsType } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HunahMap } from '@/components/HunahMap';
import { useToast } from '@/components/toast';
import { AlertCard, AppBar, Button, EmptyState, LoadingView, StatusWord } from '@/components/ui';
import { Tokens as T } from '@/design/tokens';
import { useAuth } from '@/core/auth/AuthProvider';
import { openExternalMaps, useStartCall } from '@/core/calls/useStartCall';
import { useGroups } from '@/core/groups/GroupsProvider';
import { useLang } from '@/i18n/LangProvider';
import { isApiError } from '@/shared/api/client';
import {
    fetchLiveView,
    startLiveView,
    stopLiveView,
    updateGroupMember,
    type LiveViewData,
    type MemberPayload,
} from '@/shared/api/hunah';
import { nameInitial, statusSinceLabel } from '@/shared/utils/format';

function markerColor(status: string): string {
    if (status === 'live') return T.colors.success;
    if (status === 'paused') return T.colors.warning;
    if (status === 'hidden') return T.colors.hidden;
    if (status === 'permission_off' || status === 'service_off') return T.colors.danger;
    return T.colors.muted;
}

export function MemberDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const targetId = Number(id);
    const { user: _viewer } = useAuth();
    const { groupId, data, currentGroup, memberById, reload, refreshLocations } = useGroups();
    const { t, errorText, isRtl } = useLang();
    const { showToast } = useToast();
    const { startingId, start } = useStartCall();
    const [live, setLive] = useState<LiveViewData | null>(null);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [viewError, setViewError] = useState<unknown>(null);
    const [starting, setStarting] = useState(false);
    const [hideBusy, setHideBusy] = useState(false);
    const sessionRef = useRef<string | null>(null);
    const mountedRef = useRef(true);

    const fallback = useMemo(() => memberById(targetId) ?? null, [memberById, targetId]);
    const member: MemberPayload | null = live?.member ?? fallback;
    const viewerIsAdmin = Boolean(data?.group.is_admin || currentGroup?.is_admin);

    const stopSession = useCallback(() => {
        const current = sessionRef.current;
        if (current) {
            sessionRef.current = null;
            void stopLiveView(current);
        }
        setSessionId(null);
    }, []);

    const beginView = useCallback(async () => {
        if (!groupId || !targetId || member?.is_self) return;
        setStarting(true);
        setViewError(null);
        const previous = sessionRef.current;
        if (previous) {
            sessionRef.current = null;
            void stopLiveView(previous);
        }
        try {
            const result = await startLiveView(targetId, groupId);
            if (!mountedRef.current) {
                void stopLiveView(result.session.id);
                return;
            }
            sessionRef.current = result.session.id;
            setSessionId(result.session.id);
            setLive(result);
        } catch (caught) {
            if (mountedRef.current) setViewError(caught);
        } finally {
            if (mountedRef.current) setStarting(false);
        }
    }, [groupId, member?.is_self, targetId]);

    useEffect(() => {
        mountedRef.current = true;
        setLive(null);
        setViewError(null);
        void beginView();
        return () => {
            mountedRef.current = false;
            const current = sessionRef.current;
            sessionRef.current = null;
            if (current) void stopLiveView(current);
        };
        // beginView is stable for the same group and member.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [groupId, targetId]);

    useEffect(() => {
        if (!sessionId) return;
        const timer = setInterval(() => {
            void (async () => {
                try {
                    const next = await fetchLiveView(sessionId);
                    if (!mountedRef.current) return;
                    setLive(next);
                    setViewError(null);
                    void refreshLocations().catch(() => undefined);
                } catch (caught) {
                    if (!mountedRef.current) return;
                    if (isApiError(caught) && caught.status === 410) await beginView();
                    else if (isApiError(caught) && [403, 404].includes(caught.status)) setViewError(caught);
                }
            })();
        }, 3000);
        return () => clearInterval(timer);
    }, [beginView, refreshLocations, sessionId]);

    const toggleHidden = useCallback(async () => {
        if (!member || !groupId || hideBusy) return;
        setHideBusy(true);
        try {
            await updateGroupMember(groupId, member.id, { hidden: !member.hidden_by_admin });
            await reload();
        } catch (caught) {
            showToast('error', errorText(caught));
        } finally {
            setHideBusy(false);
        }
    }, [errorText, groupId, hideBusy, member, reload, showToast]);

    const goBack = useCallback(() => {
        if (router.canGoBack()) router.back();
        else router.replace('/(app)');
    }, []);

    if (!member) {
        if (!data) {
            return (
                <View style={styles.root}>
                    <LoadingView />
                </View>
            );
        }
        return (
            <View style={styles.root}>
                <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
                    <AppBar title={t('tab_map')} onBack={goBack} />
                    <EmptyState icon="person-outline" title={t('err_not_in_group')} />
                </SafeAreaView>
            </View>
        );
    }

    const hasLocation = Boolean(member.location);
    const rowDir = { flexDirection: isRtl ? ('row-reverse' as const) : ('row' as const) };
    const align = { textAlign: isRtl ? ('right' as const) : ('left' as const) };
    const chevronName: keyof typeof IoniconsType.glyphMap = isRtl ? 'chevron-back' : 'chevron-forward';
    const initial = nameInitial(member.name);
    const since = statusSinceLabel(member.status, member.status_at, member.last_seen_at, t);
    const liveActive = Boolean(sessionId) && !viewError;
    const unavailableText = (() => {
        switch (member.status) {
            case 'paused':
                return t('location_unavailable_paused', { name: member.name });
            case 'hidden':
                return t('location_unavailable_hidden');
            case 'permission_off':
                return t('location_unavailable_permission', { name: member.name });
            case 'service_off':
                return t('location_unavailable_service', { name: member.name });
            default:
                return hasLocation ? t('location_unavailable_offline') : t('no_location_yet');
        }
    })();

    return (
        <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
            <AppBar title={t('member_detail_title', { name: member.name })} onBack={goBack} />
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {hasLocation ? (
                    <View style={styles.mapWrap}>
                        <HunahMap
                            markers={[
                                {
                                    id: String(member.id),
                                    latitude: member.location!.latitude,
                                    longitude: member.location!.longitude,
                                    color: markerColor(member.status),
                                    initial,
                                },
                            ]}
                            center={{ latitude: member.location!.latitude, longitude: member.location!.longitude }}
                            zoom={15}
                            style={StyleSheet.absoluteFill}
                            attributionPosition={{ bottom: T.spacing.xs, left: T.spacing.sm }}
                        />
                    </View>
                ) : null}

                <View style={[styles.identity, rowDir]}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{initial}</Text>
                    </View>
                    <View style={styles.identityCopy}>
                        <Text style={[styles.name, align]}>{member.name}</Text>
                        <View style={[styles.statusRow, rowDir]}>
                            <StatusWord status={member.status} />
                        </View>
                        {since ? <Text style={[styles.meta, align]}>{since}</Text> : null}
                        {member.location?.battery != null ? <Text style={[styles.meta, align]}>{t('battery_label', { value: member.location.battery })}</Text> : null}
                    </View>
                </View>

                {!hasLocation ? <AlertCard tone="info" icon="cloud-offline-outline" title={unavailableText} /> : null}
                {member.status === 'paused' || member.status === 'permission_off' || member.status === 'service_off' || member.status === 'hidden' ? (
                    <AlertCard tone="warning" icon="location-outline" title={unavailableText} />
                ) : null}
                {starting && !live ? (
                    <View style={[styles.startingRow, rowDir]}>
                        <ActivityIndicator size="small" color={T.colors.accent} />
                        <Text style={styles.meta}>{t('start_live_view')}...</Text>
                    </View>
                ) : null}
                {viewError ? (
                    <AlertCard tone="warning" icon="alert-circle-outline" title={errorText(viewError)} actionLabel={t('retry')} onAction={() => void beginView()} />
                ) : null}
                {liveActive ? (
                    <AlertCard tone="success" icon="eye-outline" title={t('member_live_title', { name: member.name })} message={t('member_live_body')} />
                ) : null}

                <Button
                    label={liveActive ? t('stop_live_view') : t('start_live_view')}
                    icon={liveActive ? 'eye-off-outline' : 'eye-outline'}
                    tone={liveActive ? 'secondary' : 'primary'}
                    onPress={() => {
                        if (liveActive) stopSession();
                        else void beginView();
                    }}
                    busy={starting}
                    disabled={starting}
                />

                <View style={[styles.callRow, rowDir]}>
                    <Button
                        label={t('call_button')}
                        icon="call-outline"
                        tone="secondary"
                        onPress={() => void start(member.id, false, groupId)}
                        busy={startingId === member.id}
                        disabled={!groupRoleCanCall(member)}
                        style={styles.callButton}
                    />
                    <Button
                        label={t('video_call')}
                        icon="videocam-outline"
                        tone="secondary"
                        onPress={() => void start(member.id, true, groupId)}
                        busy={startingId === member.id}
                        disabled={!groupRoleCanCall(member)}
                        style={styles.callButton}
                    />
                </View>

                <View style={styles.surface}>
                    <Pressable
                        accessibilityRole="button"
                        onPress={() => router.push({ pathname: '/(app)/navigate/[id]', params: { id: String(member.id) } })}
                        style={({ pressed }) => [styles.row, rowDir, pressed && styles.pressed]}
                    >
                        <Ionicons name="navigate-outline" size={22} color={T.colors.accent} />
                        <Text style={[styles.rowTitle, align]}>{t('navigate_to', { name: member.name })}</Text>
                        <Ionicons name={chevronName} size={20} color={T.colors.muted} />
                    </Pressable>
                    <View style={styles.divider} />
                    <Pressable
                        accessibilityRole="button"
                        onPress={() => {
                            if (member.location) void openExternalMaps(member.location.latitude, member.location.longitude, (message) => showToast('error', message));
                        }}
                        style={({ pressed }) => [styles.row, rowDir, pressed && styles.pressed]}
                    >
                        <Ionicons name="map-outline" size={22} color={T.colors.accent} />
                        <Text style={[styles.rowTitle, align]}>{t('open_google_maps')}</Text>
                        <Ionicons name={chevronName} size={20} color={T.colors.muted} />
                    </Pressable>
                    <View style={styles.divider} />
                    <Pressable
                        accessibilityRole="button"
                        onPress={() => router.push({ pathname: '/(app)/voice/[id]', params: { id: String(member.id) } })}
                        style={({ pressed }) => [styles.row, rowDir, pressed && styles.pressed]}
                    >
                        <Ionicons name="mic-outline" size={22} color={T.colors.accent} />
                        <Text style={[styles.rowTitle, align]}>{t('voice_notes')}</Text>
                        <Ionicons name={chevronName} size={20} color={T.colors.muted} />
                    </Pressable>
                    {viewerIsAdmin && !member.is_self ? (
                        <>
                            <View style={styles.divider} />
                            <Pressable
                                accessibilityRole="button"
                                onPress={() => void toggleHidden()}
                                disabled={hideBusy}
                                style={({ pressed }) => [styles.row, rowDir, pressed && styles.pressed]}
                            >
                                <Ionicons name={member.hidden_by_admin ? 'eye-outline' : 'eye-off-outline'} size={22} color={T.colors.accent} />
                                <Text style={[styles.rowTitle, align]}>{member.hidden_by_admin ? t('admin_unhide') : t('admin_hide')}</Text>
                                {hideBusy ? <ActivityIndicator size="small" color={T.colors.accent} /> : null}
                            </Pressable>
                        </>
                    ) : null}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

function groupRoleCanCall(_member: MemberPayload): boolean {
    return true;
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: T.colors.surfaceMuted },
    safe: { flex: 1, backgroundColor: T.colors.surface },
    content: { padding: T.spacing.lg, gap: T.spacing.lg, paddingBottom: T.spacing.xxxl },
    mapWrap: { height: 220, borderRadius: T.radii.xl, overflow: 'hidden', borderWidth: 1, borderColor: T.colors.line, backgroundColor: T.colors.background },
    identity: { alignItems: 'center', gap: T.spacing.md },
    avatar: { width: 56, height: 56, borderRadius: T.radii.full, backgroundColor: T.colors.ink, alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: T.colors.white, fontFamily: T.fonts.bold, fontSize: T.typography.markerInitial.fontSize, lineHeight: T.typography.markerInitial.lineHeight },
    identityCopy: { flex: 1, gap: T.spacing.xs },
    name: { color: T.colors.ink, fontFamily: T.fonts.bold, fontSize: T.typography.heading.fontSize, lineHeight: T.typography.heading.lineHeight },
    statusRow: { alignItems: 'center' },
    meta: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    startingRow: { alignItems: 'center', gap: T.spacing.sm },
    callRow: { gap: T.spacing.sm },
    callButton: { flex: 1 },
    surface: { backgroundColor: T.colors.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: T.colors.line, borderRadius: T.radii.xl, overflow: 'hidden' },
    row: { alignItems: 'center', gap: T.spacing.md, minHeight: 60, paddingHorizontal: T.spacing.lg, paddingVertical: T.spacing.md },
    rowTitle: { flex: 1, color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
    divider: { height: 1, backgroundColor: T.colors.line, marginHorizontal: T.spacing.lg },
    pressed: { backgroundColor: T.colors.surfaceMuted },
});
