import { Ionicons } from '@expo/vector-icons';
import { OfflineManager, type OfflinePack } from '@maplibre/maplibre-react-native';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useToast } from '@/components/toast';
import { AppBar, Button } from '@/components/ui';
import { Tokens as T } from '@/design/tokens';
import { OFFLINE_PACKS } from '@/constants/guide';
import { useLang } from '@/i18n/LangProvider';
import { OFFLINE_MAP_STYLE_URL } from '@/shared/api/client';

type PackState = { percent: number; done: boolean; error: boolean };

export function OfflineMapsScreen() {
    const { t, isRtl } = useLang();
    const { showToast } = useToast();
    const [states, setStates] = useState<Record<string, PackState>>({});
    const [busy, setBusy] = useState(false);
    const [initializing, setInitializing] = useState(true);

    const refreshPacks = useCallback(async () => {
        if (Platform.OS === 'web') {
            setInitializing(false);
            return;
        }
        try {
            const packs = await OfflineManager.getPacks();
            const next: Record<string, PackState> = {};
            for (const pack of packs) {
                const packId = String(pack.metadata?.packId ?? '');
                if (!packId) continue;
                const status = await pack.status().catch(() => null);
                next[packId] = { percent: status?.percentage ?? 0, done: status?.state === 'complete', error: false };
            }
            setStates((current) => ({ ...current, ...next }));
        } catch {
            // ignore
        } finally {
            setInitializing(false);
        }
    }, []);

    useEffect(() => {
        void refreshPacks();
    }, [refreshPacks]);

    const allDone = OFFLINE_PACKS.every((pack) => states[pack.id]?.done);

    const downloadAll = useCallback(async () => {
        if (busy) return;
        if (Platform.OS === 'web') {
            showToast('warning', t('offline_failed'));
            return;
        }
        setBusy(true);
        try {
            const existing = await OfflineManager.getPacks();
            const byId = new Map<string, OfflinePack>();
            for (const pack of existing) {
                const packId = String(pack.metadata?.packId ?? '');
                if (packId) byId.set(packId, pack);
            }
            if (allDone) {
                for (const pack of byId.values()) {
                    await OfflineManager.deletePack(pack.id).catch(() => undefined);
                }
                byId.clear();
                setStates({});
            }
            for (const packDef of OFFLINE_PACKS) {
                const existingPack = byId.get(packDef.id);
                if (existingPack) {
                    const status = await existingPack.status().catch(() => null);
                    if (status?.state === 'complete' && status.requiredResourceCount > 0) {
                        setStates((current) => ({ ...current, [packDef.id]: { percent: 100, done: true, error: false } }));
                        continue;
                    }
                    await OfflineManager.deletePack(existingPack.id).catch(() => undefined);
                }
                setStates((current) => ({ ...current, [packDef.id]: { percent: 0, done: false, error: false } }));
                const created = await OfflineManager.createPack(
                    {
                        mapStyle: OFFLINE_MAP_STYLE_URL,
                        bounds: packDef.bounds,
                        minZoom: packDef.minZoom,
                        maxZoom: packDef.maxZoom,
                        metadata: { packId: packDef.id },
                    },
                    (pack, status) => {
                        setStates((current) => ({
                            ...current,
                            [packDef.id]: { percent: Math.max(0, Math.min(100, Math.round(status.percentage))), done: status.state === 'complete', error: false },
                        }));
                    },
                    (pack, error) => {
                        setStates((current) => ({ ...current, [packDef.id]: { percent: 0, done: false, error: true } }));
                        showToast('error', t('offline_failed'));
                    },
                );
                const initial = await created.status().catch(() => null);
                if (initial) {
                    setStates((current) => ({
                        ...current,
                        [packDef.id]: {
                            percent: Math.max(0, Math.min(100, Math.round(initial.percentage))),
                            done: initial.state === 'complete',
                            error: false,
                        },
                    }));
                }
            }
            showToast('info', t('offline_download'));
        } catch (caught) {
            showToast('error', t('offline_failed'));
        } finally {
            setBusy(false);
        }
    }, [allDone, busy, showToast, t]);

    const align = { textAlign: isRtl ? ('right' as const) : ('left' as const) };
    const rowDir = { flexDirection: isRtl ? ('row-reverse' as const) : ('row' as const) };
    const totalPercent = Math.round(OFFLINE_PACKS.reduce((sum, pack) => sum + (states[pack.id]?.percent ?? 0), 0) / OFFLINE_PACKS.length);

    return (
        <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
            <AppBar title={t('offline_section_title')} onBack={() => router.back()} />
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.intro}>
                    <View style={styles.iconCircle}>
                        <Ionicons name="map-outline" size={32} color={T.colors.ink} />
                    </View>
                    <Text style={[styles.introText, align]}>{t('offline_section_desc')}</Text>
                </View>

                {initializing ? (
                    <Text style={[styles.status, align]}>{t('offline_checking')}</Text>
                ) : null}
                {allDone ? (
                    <View style={[styles.successCard, rowDir]}>
                        <Ionicons name="checkmark-circle" size={22} color={T.colors.success} />
                        <Text style={styles.successText}>{t('offline_ready')}</Text>
                    </View>
                ) : null}
                {busy || totalPercent > 0 ? (
                    <Text style={[styles.status, align]}>
                        {allDone ? t('offline_ready') : busy ? t('offline_downloading', { percent: totalPercent }) : t('offline_partial')}
                    </Text>
                ) : null}

                <View style={styles.surface}>
                    {OFFLINE_PACKS.map((pack, index) => {
                        const state = states[pack.id];
                        return (
                            <View key={pack.id}>
                                <View style={styles.row}>
                                    <View style={[styles.rowHead, rowDir]}>
                                        <Text style={[styles.rowTitle, align]}>{t(pack.labelKey)}</Text>
                                        {state?.done ? <Ionicons name="checkmark-circle" size={22} color={T.colors.success} /> : null}
                                        {state?.error ? <Ionicons name="alert-circle" size={22} color={T.colors.danger} /> : null}
                                    </View>
                                    <View style={styles.progressTrack}>
                                        <View style={[styles.progressFill, { width: `${state?.percent ?? 0}%`, backgroundColor: state?.error ? T.colors.danger : T.colors.success }]} />
                                    </View>
                                    <Text style={[styles.percent, align]}>{state ? `${state.percent}%` : t('offline_section_title')}</Text>
                                </View>
                                {index < OFFLINE_PACKS.length - 1 ? <View style={styles.divider} /> : null}
                            </View>
                        );
                    })}
                </View>

                <Button
                    label={busy ? t('offline_checking') : allDone ? t('offline_redownload') : t('offline_download')}
                    icon="cloud-download-outline"
                    onPress={() => void downloadAll()}
                    busy={busy}
                    disabled={busy}
                />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: T.colors.surface },
    content: { padding: T.spacing.lg, gap: T.spacing.lg, paddingBottom: T.spacing.xxxl },
    intro: { alignItems: 'center', gap: T.spacing.md, paddingVertical: T.spacing.md },
    iconCircle: { width: 64, height: 64, borderRadius: T.radii.full, backgroundColor: T.colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
    introText: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.body.fontSize, lineHeight: T.typography.body.lineHeight, textAlign: 'center', maxWidth: 320 },
    status: { color: T.colors.inkSoft, fontFamily: T.fonts.medium, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    successCard: { flexDirection: 'row', alignItems: 'center', gap: T.spacing.sm, backgroundColor: T.colors.successSoft, borderRadius: T.radii.xl, padding: T.spacing.md },
    successText: { flex: 1, color: T.colors.successInk, fontFamily: T.fonts.semibold, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    surface: { backgroundColor: T.colors.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: T.colors.line },
    row: { paddingHorizontal: T.spacing.lg, paddingVertical: T.spacing.md, gap: T.spacing.sm },
    rowHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: T.spacing.sm },
    rowTitle: { flex: 1, color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
    progressTrack: { height: 6, borderRadius: T.radii.full, backgroundColor: T.colors.surfaceMuted, overflow: 'hidden' },
    progressFill: { height: 6, borderRadius: T.radii.full },
    percent: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    divider: { height: 1, backgroundColor: T.colors.line, marginHorizontal: T.spacing.lg },
});
