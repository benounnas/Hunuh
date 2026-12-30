import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, LayoutAnimation, PanResponder, Platform, Pressable, ScrollView, StyleSheet, Text, UIManager, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { GroupSwitcherModal } from '@/components/GroupSwitcherModal';
import { HunahMap, type MapMarker } from '@/components/HunahMap';
import { MemberRow } from '@/components/MemberRow';
import { useToast } from '@/components/toast';
import { AlertCard, IconButton } from '@/components/ui';
import { Tokens as T } from '@/design/tokens';
import type { MemberStatus } from '@/design/types';
import { useAuth } from '@/core/auth/AuthProvider';
import { openExternalMaps, useStartCall } from '@/core/calls/useStartCall';
import { useGroups } from '@/core/groups/GroupsProvider';
import { getCurrentCoordinates } from '@/core/tracking';
import { useLang } from '@/i18n/LangProvider';
import { MECCA_CENTER } from '@/constants/guide';
import type { MemberPayload } from '@/shared/api/hunah';
import { nameInitial } from '@/shared/utils/format';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    try {
        UIManager.setLayoutAnimationEnabledExperimental(true);
    } catch {
        // LayoutAnimation is not available on every runtime.
    }
}

function animateSheet() {
    try {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    } catch {
        // LayoutAnimation is best effort.
    }
}

function markerColor(status: MemberStatus): string {
    if (status === 'live') return T.colors.success;
    if (status === 'paused') return T.colors.warning;
    if (status === 'hidden') return T.colors.hidden;
    if (status === 'permission_off' || status === 'service_off') return T.colors.danger;
    return T.colors.muted;
}

export function HomeMapScreen({ initialMode = 'open', initialSwitcher = false }: { initialMode?: 'open' | 'full'; initialSwitcher?: boolean }) {
    const insets = useSafeAreaInsets();
    const { height: windowHeight } = useWindowDimensions();
    const { t, errorText, isRtl } = useLang();
    const { user, refreshUser } = useAuth();
    const { groups, groupId, currentGroup, data, members, myMember, loading, refreshing, error, reload, pauseSharing, resumeSharing, runTrackingSupervisor } = useGroups();
    const { showToast } = useToast();
    const { startingId, start } = useStartCall();
    const [fullMode, setFullMode] = useState(initialMode === 'full');
    const [switcherOpen, setSwitcherOpen] = useState(initialSwitcher);
    const [sheetTall, setSheetTall] = useState(false);
    const [collapsedHidden, setCollapsedHidden] = useState(false);
    const [confirmPause, setConfirmPause] = useState(false);
    const [pausing, setPausing] = useState(false);
    const [resuming, setResuming] = useState(false);
    const [locating, setLocating] = useState(false);
    const [center, setCenter] = useState<{ latitude: number; longitude: number }>(MECCA_CENTER);
    const [zoom, setZoom] = useState(11);
    const centeredGroupRef = useRef<number | null>(null);
    const dragY = useRef(new Animated.Value(0)).current;
    const listAtTopRef = useRef(true);
    const listContentHeightRef = useRef(0);
    const listViewportHeightRef = useRef(0);
    const headerTouchRef = useRef(false);

    const panResponder = useMemo(
        () =>
            PanResponder.create({
                onMoveShouldSetPanResponderCapture: (_, gesture) => {
                    if (Math.abs(gesture.dy) <= 8 || Math.abs(gesture.dy) <= Math.abs(gesture.dx) * 1.2) return false;
                    if (headerTouchRef.current || fullMode) return true;
                    if (gesture.dy > 0 && listAtTopRef.current) return true;
                    if (
                        gesture.dy < 0 &&
                        listAtTopRef.current &&
                        listContentHeightRef.current <= listViewportHeightRef.current + 4
                    ) {
                        return true;
                    }
                    return false;
                },
                onPanResponderMove: (_, gesture) => {
                    dragY.setValue(gesture.dy * 0.4);
                },
                onPanResponderRelease: (_, gesture) => {
                    Animated.spring(dragY, { toValue: 0, useNativeDriver: false, speed: 20, bounciness: 4 }).start();
                    const draggedUp = gesture.dy < -32 || gesture.vy < -0.4;
                    const draggedDown = gesture.dy > 32 || gesture.vy > 0.4;
                    if (draggedUp) {
                        if (fullMode) {
                            animateSheet();
                            setCollapsedHidden(false);
                            setSheetTall(false);
                            setFullMode(false);
                        } else if (!sheetTall) {
                            animateSheet();
                            setSheetTall(true);
                        }
                    } else if (draggedDown) {
                        if (sheetTall) {
                            animateSheet();
                            setSheetTall(false);
                        } else if (!fullMode) {
                            animateSheet();
                            setSheetTall(false);
                            setCollapsedHidden(false);
                            setFullMode(true);
                        }
                    }
                },
                onPanResponderTerminate: () => {
                    Animated.spring(dragY, { toValue: 0, useNativeDriver: false }).start();
                },
            }),
        [collapsedHidden, dragY, fullMode, sheetTall],
    );

    useEffect(() => {
        setFullMode(initialMode === 'full');
    }, [initialMode]);

    useEffect(() => {
        if (initialSwitcher) setSwitcherOpen(true);
    }, [initialSwitcher]);

    useEffect(() => {
        if (groupId === centeredGroupRef.current) return;
        if (!data && !myMember) return;
        centeredGroupRef.current = groupId;
        const located = members.filter((member) => member.location !== null);
        const preferred = myMember?.location ?? located[0]?.location ?? null;
        if (preferred) {
            setCenter({ latitude: preferred.latitude, longitude: preferred.longitude });
            setZoom(14);
        } else {
            setCenter(MECCA_CENTER);
            setZoom(11);
        }
    }, [data, groupId, members, myMember]);

    const otherMembers = useMemo(() => members.filter((member) => !member.is_self), [members]);
    const selfStatus: MemberStatus = myMember?.status ?? (user?.sharing_paused ? 'paused' : 'offline');
    const selfLocation = myMember?.location ?? null;

    const markers = useMemo<MapMarker[]>(
        () =>
            members
                .filter((member) => !member.is_self && member.location !== null)
                .map((member) => ({
                    id: String(member.id),
                    latitude: member.location!.latitude,
                    longitude: member.location!.longitude,
                    color: markerColor(member.status),
                    initial: nameInitial(member.name),
                    onPress: () => router.push({ pathname: '/(app)/navigate/[id]', params: { id: String(member.id) } }),
                })),
        [members],
    );

    const locateMe = useCallback(async () => {
        if (locating) return;
        setLocating(true);
        try {
            const coordinates = (await getCurrentCoordinates()) ?? selfLocation;
            if (coordinates) {
                setCenter({ latitude: coordinates.latitude, longitude: coordinates.longitude });
                setZoom(15);
            } else {
                showToast('warning', t('locate_me'));
            }
        } finally {
            setLocating(false);
        }
    }, [locating, selfLocation, showToast, t]);

    const onCall = useCallback(
        (member: MemberPayload) => {
            void start(member.id, false, groupId);
        },
        [groupId, start],
    );

    const onLocation = useCallback(
        (member: MemberPayload) => {
            if (!member.location) return;
            void openExternalMaps(member.location.latitude, member.location.longitude, (message) => showToast('error', message));
        },
        [showToast],
    );

    const doPause = useCallback(async () => {
        if (pausing) return;
        setPausing(true);
        try {
            await pauseSharing();
            await refreshUser().catch(() => undefined);
            setConfirmPause(false);
        } catch (caught) {
            showToast('error', errorText(caught));
        } finally {
            setPausing(false);
        }
    }, [errorText, pauseSharing, pausing, refreshUser, showToast]);

    const doResume = useCallback(async () => {
        if (resuming) return;
        setResuming(true);
        try {
            await resumeSharing();
        } catch (caught) {
            showToast('error', errorText(caught));
        } finally {
            setResuming(false);
        }
    }, [errorText, resuming, resumeSharing, showToast]);

    const rowDir = { flexDirection: isRtl ? ('row-reverse' as const) : ('row' as const) };
    const controlsDir = { flexDirection: isRtl ? ('row-reverse' as const) : ('row' as const) };
    const align = { textAlign: isRtl ? ('right' as const) : ('left' as const) };
    const sheetHeight = fullMode ? 112 : Math.round(windowHeight * (sheetTall ? 0.8 : 0.58));
    const activeGroup = currentGroup ?? groups.find((group) => group.id === groupId) ?? null;
    const showSelfPaused = user?.sharing_paused || selfStatus === 'paused';
    const showSelfHidden = !showSelfPaused && selfStatus === 'hidden';
    const showSelfPermission = !showSelfPaused && selfStatus === 'permission_off';
    const showSelfService = !showSelfPaused && selfStatus === 'service_off';

    return (
        <View style={styles.root}>
            <HunahMap
                markers={markers}
                self={selfLocation ? { latitude: selfLocation.latitude, longitude: selfLocation.longitude } : null}
                center={center}
                zoom={zoom}
                style={StyleSheet.absoluteFill}
                attributionPosition={{ top: insets.top + (fullMode ? 82 : 16), left: T.spacing.lg }}
            />

            <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                {fullMode ? (
                    <View pointerEvents="box-none" style={[styles.searchWrap, { paddingTop: insets.top + T.spacing.md }]}>
                        <View style={[styles.searchBar, rowDir]}>
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={t('current_group')}
                                onPress={() => setSwitcherOpen(true)}
                                style={styles.avatarButton}
                            >
                                <Text style={styles.avatarText}>{nameInitial(activeGroup?.name ?? 'H')}</Text>
                            </Pressable>
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={t('search_family')}
                                onPress={() => router.push('/(app)/member-search')}
                                style={[styles.searchField, rowDir]}
                            >
                                <Text numberOfLines={1} style={[styles.searchText, align]}>{t('search_family')}</Text>
                                <Ionicons name="search-outline" size={20} color={T.colors.muted} />
                            </Pressable>
                        </View>
                    </View>
                ) : (
                    <View style={{ height: insets.top + T.spacing.md }} />
                )}

                <View style={styles.spacer} pointerEvents="box-none" />

                <View pointerEvents="box-none" style={[styles.locateRow, { alignItems: isRtl ? 'flex-start' : 'flex-end' }]}>
                    <IconButton icon="locate-outline" accessibilityLabel={t('locate_me')} onPress={() => void locateMe()} busy={locating} />
                </View>

                {fullMode && collapsedHidden ? (
                    <Pressable
                        accessibilityRole="button"
                        onPress={() => setCollapsedHidden(false)}
                        style={[styles.reopenPill, rowDir]}
                    >
                        <Ionicons name="people-outline" size={18} color={T.colors.ink} />
                        <Text style={styles.reopenText}>{activeGroup?.name ?? t('current_group')}</Text>
                    </Pressable>
                ) : (
                    <Animated.View
                        {...panResponder.panHandlers}
                        style={[styles.sheet, { height: sheetHeight, transform: [{ translateY: dragY }] }]}
                    >
                        <View
                            onTouchStart={() => {
                                headerTouchRef.current = true;
                            }}
                            onTouchEnd={() => {
                                headerTouchRef.current = false;
                            }}
                            onTouchCancel={() => {
                                headerTouchRef.current = false;
                            }}
                        >
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={t('sheet_expand')}
                                onPress={() => {
                                    animateSheet();
                                    if (fullMode) {
                                        setCollapsedHidden(false);
                                        setSheetTall(false);
                                        setFullMode(false);
                                    } else {
                                        setSheetTall((current) => !current);
                                    }
                                }}
                                style={styles.handleButton}
                            >
                                <View style={styles.handle} />
                            </Pressable>
                            <View style={[styles.sheetHeader, controlsDir]}>
                                <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel={t('sheet_close')}
                                    onPress={() => {
                                        animateSheet();
                                        if (fullMode) {
                                            setCollapsedHidden(true);
                                        } else {
                                            setSheetTall(false);
                                            setCollapsedHidden(false);
                                            setFullMode(true);
                                        }
                                    }}
                                    style={styles.sheetControl}
                                >
                                    <Ionicons name="close" size={20} color={T.colors.muted} />
                                </Pressable>
                                <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel={t('sheet_expand')}
                                    onPress={() => {
                                        animateSheet();
                                        if (fullMode) {
                                            setCollapsedHidden(false);
                                            setSheetTall(false);
                                            setFullMode(false);
                                        } else {
                                            setSheetTall((current) => !current);
                                        }
                                    }}
                                    style={styles.sheetControl}
                                >
                                    <Ionicons name={sheetTall ? 'chevron-down' : 'chevron-up'} size={20} color={T.colors.muted} />
                                </Pressable>
                            </View>
                        </View>

                        {!fullMode ? (
                            <ScrollView
                                style={styles.sheetScroll}
                                contentContainerStyle={styles.sheetContent}
                                showsVerticalScrollIndicator={false}
                                keyboardShouldPersistTaps="handled"
                                scrollEventThrottle={16}
                                onScroll={(event) => {
                                    const offset = event.nativeEvent.contentOffset.y;
                                    listAtTopRef.current = offset <= 2;
                                }}
                                onLayout={(event) => {
                                    listViewportHeightRef.current = event.nativeEvent.layout.height;
                                }}
                                onContentSizeChange={(_width, height) => {
                                    listContentHeightRef.current = height;
                                }}
                            >
                                {loading && !data ? (
                                    <View style={styles.centerBox}>
                                        <ActivityIndicator color={T.colors.accent} />
                                        <Text style={styles.loadingText}>{t('loading_locations')}</Text>
                                    </View>
                                ) : null}

                                {error && !data ? (
                                    <View style={styles.alertWrap}>
                                        <AlertCard
                                            tone="danger"
                                            icon="cloud-offline-outline"
                                            title={errorText(error)}
                                            actionLabel={refreshing ? t('loading') : t('retry')}
                                            actionBusy={refreshing}
                                            onAction={() => void reload()}
                                        />
                                    </View>
                                ) : null}

                                {showSelfPaused ? (
                                    <View style={styles.alertWrap}>
                                        <AlertCard
                                            tone="warning"
                                            icon="pause-circle-outline"
                                            title={t('self_paused_title')}
                                            message={t('self_paused_body')}
                                            actionLabel={t('resume_sharing')}
                                            actionBusy={resuming}
                                            onAction={() => void doResume()}
                                        />
                                    </View>
                                ) : null}
                                {showSelfHidden ? (
                                    <View style={styles.alertWrap}>
                                        <AlertCard tone="info" icon="eye-off-outline" title={t('self_hidden_title')} message={t('self_hidden_body')} />
                                    </View>
                                ) : null}
                                {showSelfPermission ? (
                                    <View style={styles.alertWrap}>
                                        <AlertCard
                                            tone="danger"
                                            icon="location-outline"
                                            title={t('self_permission_title')}
                                            message={t('self_permission_body')}
                                            actionLabel={t('fix_location')}
                                            onAction={() => router.push('/(app)/permissions')}
                                        />
                                    </View>
                                ) : null}
                                {showSelfService ? (
                                    <View style={styles.alertWrap}>
                                        <AlertCard
                                            tone="danger"
                                            icon="alert-circle-outline"
                                            title={t('self_service_title')}
                                            message={t('self_service_body')}
                                            actionLabel={t('fix_location')}
                                            onAction={() => {
                                                void runTrackingSupervisor(true).then(() => reload());
                                                router.push('/(app)/permissions');
                                            }}
                                        />
                                    </View>
                                ) : null}

                                {otherMembers.length > 0 ? (
                                    <View style={styles.listSurface}>
                                        {otherMembers.map((member, index) => (
                                            <View key={member.id}>
                                                <MemberRow
                                                    member={member}
                                                    onOpen={() => router.push({ pathname: '/(app)/member/[id]', params: { id: String(member.id) } })}
                                                    onCall={() => onCall(member)}
                                                    onLocation={() => onLocation(member)}
                                                    trailing={startingId === member.id ? <ActivityIndicator size="small" color={T.colors.accent} /> : undefined}
                                                />
                                                {index < otherMembers.length - 1 ? <View style={styles.divider} /> : null}
                                            </View>
                                        ))}
                                    </View>
                                ) : !loading ? (
                                    <View style={styles.centerBox}>
                                        <Text style={styles.emptyText}>{t('members_empty')}</Text>
                                    </View>
                                ) : null}

                                {!showSelfPaused ? (
                                    <Pressable
                                        accessibilityRole="button"
                                        accessibilityLabel={t('pause_sharing')}
                                        onPress={() => setConfirmPause(true)}
                                        style={({ pressed }) => [styles.pauseRow, pressed && styles.pressed]}
                                    >
                                        <Text style={styles.pauseText}>{t('pause_sharing')}</Text>
                                        <Ionicons name="pause-circle-outline" size={20} color={T.colors.muted} />
                                    </Pressable>
                                ) : null}
                            </ScrollView>
                        ) : null}
                    </Animated.View>
                )}

            </View>

            <GroupSwitcherModal
                visible={switcherOpen}
                onClose={() => setSwitcherOpen(false)}
                onAddGroup={() => {
                    setSwitcherOpen(false);
                    router.push('/(app)/add-group');
                }}
            />

            <ConfirmDialog
                visible={confirmPause}
                title={t('pause_sharing')}
                message={t('self_paused_body')}
                confirmLabel={t('pause_sharing')}
                cancelLabel={t('cancel')}
                danger
                busy={pausing}
                onConfirm={() => void doPause()}
                onCancel={() => setConfirmPause(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: T.colors.background },
    spacer: { flex: 1 },
    searchWrap: { paddingHorizontal: T.spacing.lg, paddingBottom: T.spacing.xs },
    searchBar: {
        height: 48,
        borderRadius: T.radii.full,
        backgroundColor: T.colors.surface,
        borderWidth: 1,
        borderColor: T.colors.line,
        alignItems: 'center',
        paddingHorizontal: T.spacing.px,
        gap: T.spacing.xs,
        boxShadow: T.shadows.shadowMd,
    },
    avatarButton: { width: 44, height: 44, borderRadius: T.radii.full, backgroundColor: T.colors.ink, alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: T.colors.white, fontFamily: T.fonts.bold, fontSize: T.typography.badgeInitial.fontSize, lineHeight: T.typography.badgeInitial.lineHeight },
    searchField: { flex: 1, height: 44, alignItems: 'center', gap: T.spacing.sm, paddingHorizontal: T.spacing.sm },
    searchText: { flex: 1, color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.body.fontSize, lineHeight: T.typography.body.lineHeight },
    locateRow: { paddingHorizontal: T.spacing.lg, paddingBottom: T.spacing.md },
    reopenPill: {
        alignSelf: 'center',
        marginBottom: T.spacing.md,
        backgroundColor: T.colors.surface,
        borderWidth: 1,
        borderColor: T.colors.line,
        borderRadius: T.radii.full,
        paddingHorizontal: T.spacing.lg,
        minHeight: 44,
        alignItems: 'center',
        gap: T.spacing.sm,
        boxShadow: T.shadows.shadowMd,
    },
    reopenText: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    sheet: {
        backgroundColor: T.colors.surface,
        borderTopLeftRadius: T.radii.xl,
        borderTopRightRadius: T.radii.xl,
        borderTopWidth: 1,
        borderTopColor: T.colors.line,
        boxShadow: T.shadows.shadowLg,
    },
    handleButton: { paddingTop: T.spacing.sm, paddingBottom: T.spacing.xs, alignItems: 'center' },
    handle: { width: 40, height: 4, borderRadius: T.radii.full, backgroundColor: T.colors.surfacePressed },
    sheetHeader: { width: '100%', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: T.spacing.sm, gap: T.spacing.sm },
    sheetControl: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: T.radii.full },
    sheetScroll: { flex: 1 },
    sheetContent: { paddingBottom: T.spacing.md, gap: T.spacing.md },
    alertWrap: { paddingHorizontal: T.spacing.lg },
    listSurface: { backgroundColor: T.colors.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: T.colors.line },
    divider: { height: 1, backgroundColor: T.colors.line, marginHorizontal: T.spacing.lg },
    centerBox: { alignItems: 'center', justifyContent: 'center', paddingVertical: T.spacing.xl, gap: T.spacing.sm },
    loadingText: { color: T.colors.muted, fontFamily: T.fonts.medium, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    emptyText: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight, textAlign: 'center' },
    pauseRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: T.spacing.sm, minHeight: 48, paddingHorizontal: T.spacing.lg },
    pauseText: { color: T.colors.muted, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
    pressed: { backgroundColor: T.colors.surfaceMuted },
});
