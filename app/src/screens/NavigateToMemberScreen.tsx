import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { GoogleMapsPin } from '@/components/GoogleMapsPin';
import { HunahMap, type MapMarker } from '@/components/HunahMap';
import { useToast } from '@/components/toast';
import { AppBar, Button, EmptyState, IconButton, LoadingView, StatusWord } from '@/components/ui';
import { Tokens as T } from '@/design/tokens';
import { useAuth } from '@/core/auth/AuthProvider';
import { openExternalMaps, useStartCall } from '@/core/calls/useStartCall';
import { useGroups } from '@/core/groups/GroupsProvider';
import { getCurrentCoordinates } from '@/core/tracking';
import { useLang } from '@/i18n/LangProvider';
import {
    buildFallbackRoute,
    buildGuidance,
    fetchWalkingRoute,
    formatEta,
    formatWalkDistanceLabel,
    routeBounds,
    type GeoPoint,
    type WalkingRoute,
} from '@/shared/utils/navigation';
import { nameInitial } from '@/shared/utils/format';

function markerColor(status: string): string {
    if (status === 'live') return T.colors.success;
    if (status === 'paused') return T.colors.warning;
    if (status === 'hidden') return T.colors.hidden;
    if (status === 'permission_off' || status === 'service_off') return T.colors.danger;
    return T.colors.muted;
}

export function NavigateToMemberScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const targetId = Number(id);
    const insets = useSafeAreaInsets();
    const { height: windowHeight } = useWindowDimensions();
    const { user: _user } = useAuth();
    const { data, myMember, memberById, groupId } = useGroups();
    const { t, lang, errorText, isRtl } = useLang();
    const { showToast } = useToast();
    const { startingId, start } = useStartCall();
    const [devicePoint, setDevicePoint] = useState<GeoPoint | null>(null);
    const [fetchedRoute, setFetchedRoute] = useState<{ startKey: string; targetKey: string; route: WalkingRoute } | null>(null);
    const [recenterTick, setRecenterTick] = useState(0);

    useEffect(() => {
        let active = true;
        void getCurrentCoordinates().then((coords) => {
            if (active && coords) setDevicePoint({ latitude: coords.latitude, longitude: coords.longitude });
        });
        return () => {
            active = false;
        };
    }, []);

    const member = useMemo(() => memberById(targetId) ?? null, [memberById, targetId]);
    const targetLat = member?.location?.latitude ?? null;
    const targetLng = member?.location?.longitude ?? null;
    const targetPoint = useMemo<GeoPoint | null>(
        () => (targetLat !== null && targetLng !== null ? { latitude: targetLat, longitude: targetLng } : null),
        [targetLat, targetLng],
    );
    const startPoint = useMemo<GeoPoint | null>(() => {
        const source = devicePoint ?? (myMember?.location ? { latitude: myMember.location.latitude, longitude: myMember.location.longitude } : null);
        return source ? { latitude: source.latitude, longitude: source.longitude } : null;
    }, [devicePoint, myMember?.location]);

    const startKey = startPoint ? `${startPoint.latitude.toFixed(4)},${startPoint.longitude.toFixed(4)}` : null;
    const targetKey = targetPoint ? `${targetPoint.latitude.toFixed(4)},${targetPoint.longitude.toFixed(4)}` : null;

    const fallbackRoute = useMemo<WalkingRoute | null>(
        () => (startPoint && targetPoint ? buildFallbackRoute(startPoint, targetPoint) : null),
        [startPoint, targetPoint],
    );

    useEffect(() => {
        if (!startPoint || !targetPoint || !startKey || !targetKey) return;
        let cancelled = false;
        void fetchWalkingRoute(startPoint, targetPoint).then((next) => {
            if (!cancelled && next) setFetchedRoute({ startKey, targetKey, route: next });
        });
        return () => {
            cancelled = true;
        };
        // The rounded keys capture movement; small GPS jitter does not refetch.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [startKey, targetKey]);

    const route = useMemo<WalkingRoute | null>(() => {
        if (!startKey || !targetKey) return null;
        if (fetchedRoute && fetchedRoute.startKey === startKey && fetchedRoute.targetKey === targetKey) return fetchedRoute.route;
        return fallbackRoute;
    }, [fallbackRoute, fetchedRoute, startKey, targetKey]);

    const guidance = useMemo(() => {
        if (!route || !startPoint || !targetPoint || !member) return null;
        return buildGuidance(route, startPoint, targetPoint, member.name, lang);
    }, [lang, member, route, startPoint, targetPoint]);

    const bounds = useMemo<[number, number, number, number] | null>(() => {
        if (!targetPoint) return null;
        const points: GeoPoint[] = [targetPoint];
        if (startPoint) points.push(startPoint);
        if (route) {
            for (const [lng, lat] of route.coordinates) points.push({ latitude: lat, longitude: lng });
        }
        return routeBounds(points);
    }, [route, startPoint, targetPoint]);

    const closeToMap = useCallback(() => {
        router.replace('/(app)');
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
                <SafeAreaView style={styles.fallbackSafe} edges={['top', 'bottom', 'left', 'right']}>
                    <AppBar title={t('tab_map')} onBack={closeToMap} />
                </SafeAreaView>
                <EmptyState icon="person-outline" title={t('err_not_in_group')} action={<Button label={t('nav_close')} onPress={closeToMap} tone="secondary" style={{ marginHorizontal: T.spacing.xl }} />} />
            </View>
        );
    }

    if (!targetPoint) {
        return (
            <View style={styles.root}>
                <SafeAreaView style={styles.fallbackSafe} edges={['top', 'bottom', 'left', 'right']}>
                    <AppBar title={t('tab_map')} onBack={closeToMap} />
                    <EmptyState
                        icon="location-outline"
                        title={t('nav_no_location', { name: member.name })}
                        message={t('no_location_yet')}
                        action={<Button label={t('nav_close')} icon="map-outline" onPress={closeToMap} style={{ marginHorizontal: T.spacing.xl }} />}
                    />
                </SafeAreaView>
            </View>
        );
    }

    const markers: MapMarker[] = [
        {
            id: String(member.id),
            latitude: targetPoint.latitude,
            longitude: targetPoint.longitude,
            color: markerColor(member.status),
            initial: nameInitial(member.name),
        },
    ];
    const bannerTitle = guidance?.title ?? t('nav_no_self_location_title');
    const bannerSubtitle = guidance?.subtitle ?? t('nav_no_self_location_body', { name: member.name });
    const etaLabel = route ? formatEta(route.duration / 60, lang) : null;
    const distanceLabel = route ? formatWalkDistanceLabel(route, lang) : null;
    const rowDir = { flexDirection: isRtl ? ('row-reverse' as const) : ('row' as const) };
    const actionsDir = { flexDirection: isRtl ? ('row-reverse' as const) : ('row' as const) };
    const align = { textAlign: isRtl ? ('right' as const) : ('left' as const) };
    const sheetMax = Math.min(windowHeight * 0.3, 240);

    return (
        <View style={styles.root}>
            <HunahMap
                markers={markers}
                self={startPoint}
                center={{ latitude: targetPoint.latitude, longitude: targetPoint.longitude }}
                zoom={15}
                route={route}
                fitBounds={bounds}
                recenterTick={recenterTick}
                style={StyleSheet.absoluteFill}
                attributionPosition={{ top: insets.top + 116, left: T.spacing.lg }}
            />

            <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                <View pointerEvents="box-none" style={[styles.headerWrap, { paddingTop: insets.top + T.spacing.md }]}>
                    <View style={[styles.banner, rowDir]}>
                        <View style={[styles.bannerMain, rowDir]}>
                            <View style={styles.bannerIcon}>
                                <Ionicons name="arrow-forward" size={28} color={T.colors.white} />
                            </View>
                            <View style={styles.bannerCopy}>
                                <Text numberOfLines={1} style={[styles.bannerTitle, align]}>{bannerTitle}</Text>
                                <Text numberOfLines={1} style={[styles.bannerSubtitle, align]}>{bannerSubtitle}</Text>
                            </View>
                        </View>
                        <Pressable accessibilityRole="button" accessibilityLabel={t('nav_close')} onPress={closeToMap} style={({ pressed }) => [styles.bannerClose, pressed && styles.pressedDim]}>
                            <Ionicons name="close" size={20} color={T.colors.white} />
                        </Pressable>
                    </View>
                </View>

                <View style={styles.spacer} pointerEvents="box-none" />

                <View pointerEvents="box-none" style={[styles.recenterRow, { alignItems: isRtl ? 'flex-start' : 'flex-end' }]}>
                    <IconButton icon="locate" accessibilityLabel={t('nav_recenter')} onPress={() => setRecenterTick((tick) => tick + 1)} />
                </View>

                <View style={[styles.sheet, { maxHeight: sheetMax, paddingBottom: insets.bottom + T.spacing.xl }]}>
                    <View style={styles.sheetTop}>
                        {etaLabel && distanceLabel ? (
                            <View style={[styles.etaRow, rowDir]}>
                                <Text numberOfLines={1} style={[styles.etaText, align]}>{etaLabel}</Text>
                                <Text numberOfLines={1} style={[styles.distanceText, align]}>{distanceLabel}</Text>
                            </View>
                        ) : null}
                        <View style={[styles.destinationRow, rowDir]}>
                            <Text numberOfLines={2} style={[styles.destinationText, align]}>{t('nav_title', { name: member.name })}</Text>
                            <StatusWord status={member.status} />
                        </View>
                    </View>

                    <View style={[styles.actionsRow, actionsDir]}>
                        <Pressable accessibilityRole="button" accessibilityLabel={t('nav_end')} onPress={closeToMap} style={({ pressed }) => [styles.action, rowDir, styles.endAction, pressed && styles.endPressed]}>
                            <Text style={[styles.actionLabel, styles.endLabel]}>{t('nav_end')}</Text>
                        </Pressable>
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={t('call_button')}
                            onPress={() => void start(member.id, false, groupId)}
                            style={({ pressed }) => [styles.action, rowDir, styles.mutedAction, pressed && styles.mutedPressed]}
                        >
                            {startingId === member.id ? (
                                <ActivityIndicator size="small" color={T.colors.accent} />
                            ) : (
                                <Ionicons name="call-outline" size={20} color={T.colors.accent} />
                            )}
                            <Text style={styles.actionLabel}>{t('call_button')}</Text>
                        </Pressable>
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={t('open_google_maps')}
                            onPress={() => void openExternalMaps(targetPoint.latitude, targetPoint.longitude, (message) => showToast('error', message))}
                            style={({ pressed }) => [styles.action, rowDir, styles.mutedAction, pressed && styles.mutedPressed]}
                        >
                            <GoogleMapsPin size={20} />
                            <Text style={styles.actionLabel}>{t('nav_maps')}</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: T.colors.background },
    fallbackSafe: { flex: 1, backgroundColor: T.colors.surface },
    spacer: { flex: 1 },
    headerWrap: { paddingHorizontal: T.spacing.lg },
    banner: {
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: T.spacing.md,
        borderRadius: T.radii.xl,
        backgroundColor: T.colors.ink,
        paddingHorizontal: T.spacing.lg,
        paddingVertical: T.spacing.md,
        boxShadow: T.shadows.shadowLg,
    },
    bannerMain: { flex: 1, alignItems: 'center', gap: T.spacing.md },
    bannerIcon: { width: 48, height: 48, borderRadius: T.radii.full, alignItems: 'center', justifyContent: 'center', backgroundColor: T.colors.onPrimaryMuted },
    bannerCopy: { flex: 1, gap: T.spacing.xs },
    bannerTitle: { color: T.colors.white, fontFamily: T.fonts.bold, fontSize: T.typography.appbarTitle.fontSize, lineHeight: T.typography.appbarTitle.lineHeight },
    bannerSubtitle: { color: T.colors.onPrimarySoft, fontFamily: T.fonts.regular, fontSize: T.typography.body.fontSize, lineHeight: T.typography.body.lineHeight },
    bannerClose: { width: 44, height: 44, borderRadius: T.radii.full, alignItems: 'center', justifyContent: 'center', backgroundColor: T.colors.onPrimaryMuted },
    pressedDim: { opacity: 0.75 },
    recenterRow: { paddingHorizontal: T.spacing.lg, paddingBottom: T.spacing.md },
    sheet: {
        backgroundColor: T.colors.surface,
        borderTopLeftRadius: T.radii.xl,
        borderTopRightRadius: T.radii.xl,
        borderTopWidth: 1,
        borderTopColor: T.colors.line,
        paddingTop: T.spacing.lg,
        paddingHorizontal: T.spacing.lg,
        gap: T.spacing.lg,
        boxShadow: T.shadows.shadowLg,
    },
    sheetTop: { gap: T.spacing.xs },
    etaRow: { alignItems: 'baseline', gap: T.spacing.sm },
    etaText: { color: T.colors.success, fontFamily: T.fonts.bold, fontSize: T.typography.heading.fontSize, lineHeight: T.typography.heading.lineHeight },
    distanceText: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.body.fontSize, lineHeight: T.typography.body.lineHeight },
    destinationRow: { alignItems: 'center', gap: T.spacing.sm },
    destinationText: { flexShrink: 1, color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
    actionsRow: { gap: T.spacing.sm },
    action: { flex: 1, minHeight: 48, borderRadius: T.radii.sm, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: T.spacing.xs, paddingHorizontal: T.spacing.sm },
    actionLabel: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    mutedAction: { backgroundColor: T.colors.surfaceMuted },
    mutedPressed: { backgroundColor: T.colors.surfacePressed },
    endAction: { backgroundColor: T.colors.dangerSoft },
    endPressed: { backgroundColor: T.colors.dangerSoft },
    endLabel: { color: T.colors.dangerInk },
});
