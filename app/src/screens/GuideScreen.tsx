import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GoogleMapsPin } from '@/components/GoogleMapsPin';
import { AppBar } from '@/components/ui';
import { Tokens as T } from '@/design/tokens';
import { detectCity, GUIDE_PLACES, googleMapsUrl, UMRAH_STEPS, type City } from '@/constants/guide';
import { secure } from '@/core/secure';
import { useLang } from '@/i18n/LangProvider';
import * as Location from 'expo-location';

export function GuideScreen() {
    const { t, isRtl } = useLang();
    const [city, setCity] = useState<City>('mecca');
    const [checked, setChecked] = useState<Record<string, boolean>>({});

    useEffect(() => {
        let active = true;
        void (async () => {
            const stored = await secure.getGuideChecks();
            if (active && stored) {
                try {
                    setChecked(JSON.parse(stored) as Record<string, boolean>);
                } catch {
                    setChecked({});
                }
            }
            try {
                const permission = await Location.getForegroundPermissionsAsync();
                if (!permission.granted) return;
                const last = await Location.getLastKnownPositionAsync();
                if (!last) return;
                const detected = detectCity(last.coords.latitude, last.coords.longitude);
                if (active && detected) setCity(detected);
            } catch {
                // Ignore detection failure.
            }
        })();
        return () => {
            active = false;
        };
    }, []);

    const steps = useMemo(() => UMRAH_STEPS.filter((step) => step.city === city), [city]);
    const places = useMemo(() => GUIDE_PLACES.filter((place) => place.city === city), [city]);

    const toggleStep = useCallback((id: string) => {
        setChecked((current) => {
            const next = { ...current, [id]: !current[id] };
            void secure.setGuideChecks(JSON.stringify(next));
            return next;
        });
    }, []);

    const reset = useCallback(() => {
        setChecked((current) => {
            const next = { ...current };
            for (const step of UMRAH_STEPS) delete next[step.id];
            void secure.setGuideChecks(JSON.stringify(next));
            return next;
        });
    }, []);

    const doneCount = steps.filter((step) => checked[step.id]).length;
    const rowDir = { flexDirection: isRtl ? ('row-reverse' as const) : ('row' as const) };
    const align = { textAlign: isRtl ? ('right' as const) : ('left' as const) };

    return (
        <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
            <AppBar title={t('guide_title')} onBack={() => router.back()} />
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <View style={[styles.cityTabs, rowDir]}>
                    {(['mecca', 'medina'] as const).map((code) => {
                        const active = city === code;
                        return (
                            <Pressable key={code} onPress={() => setCity(code)} style={[styles.cityTab, active && styles.cityTabActive]}>
                                <Text style={[styles.cityTabText, active && styles.cityTabTextActive]}>{code === 'mecca' ? t('city_mecca') : t('city_medina')}</Text>
                            </Pressable>
                        );
                    })}
                </View>

                <View style={[styles.disclaimer, rowDir]}>
                    <Ionicons name="information-circle-outline" size={22} color={T.colors.accentInk} />
                    <Text style={[styles.disclaimerText, align]}>{t('guide_disclaimer')}</Text>
                </View>

                <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, align]}>{t('umrah_steps_title')}</Text>
                    <Text style={[styles.sectionMeta, align]}>{t('guide_progress', { done: doneCount, total: steps.length })}</Text>
                </View>
                <View style={styles.surface}>
                    {steps.map((step, index) => {
                        const done = Boolean(checked[step.id]);
                        return (
                            <View key={step.id}>
                                <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: done }} onPress={() => toggleStep(step.id)} style={({ pressed }) => [styles.stepRow, rowDir, pressed && styles.pressed]}>
                                    <Ionicons name={done ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={done ? T.colors.success : T.colors.muted} />
                                    <View style={styles.stepCopy}>
                                        <Text style={[styles.stepTitle, align, done && styles.stepTitleDone]}>{t(step.titleKey)}</Text>
                                        <Text style={[styles.stepBody, align]}>{t(step.bodyKey)}</Text>
                                    </View>
                                </Pressable>
                                {index < steps.length - 1 ? <View style={styles.divider} /> : null}
                            </View>
                        );
                    })}
                </View>
                <Pressable onPress={reset} style={styles.resetButton}>
                    <Text style={styles.resetText}>{t('reset_checklist')}</Text>
                </Pressable>

                <Text style={[styles.sectionTitle, align]}>{t('places_title')}</Text>
                <View style={styles.surface}>
                    {places.map((place, index) => (
                        <View key={place.id}>
                            <View style={[styles.placeRow, rowDir]}>
                                <View style={styles.placeCopy}>
                                    <Text style={[styles.placeName, align]}>{t(place.nameKey)}</Text>
                                    <Text style={[styles.placeDesc, align]}>{t(place.descKey)}</Text>
                                </View>
                                <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel={t('open_in_maps')}
                                    onPress={() => void Linking.openURL(googleMapsUrl(place.latitude, place.longitude)).catch(() => undefined)}
                                    style={styles.mapButton}
                                >
                                    <GoogleMapsPin size={20} />
                                </Pressable>
                            </View>
                            {index < places.length - 1 ? <View style={styles.divider} /> : null}
                        </View>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: T.colors.surface },
    content: { padding: T.spacing.lg, gap: T.spacing.lg, paddingBottom: T.spacing.xxxl },
    cityTabs: { gap: T.spacing.xs, borderBottomWidth: 1, borderBottomColor: T.colors.line },
    cityTab: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
    cityTabActive: { borderBottomColor: T.colors.accent },
    cityTabText: { color: T.colors.muted, fontFamily: T.fonts.medium, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
    cityTabTextActive: { color: T.colors.ink, fontFamily: T.fonts.bold },
    disclaimer: { alignItems: 'flex-start', gap: T.spacing.md, backgroundColor: T.colors.accentSoft, borderRadius: T.radii.xl, padding: T.spacing.md },
    disclaimerText: { flex: 1, color: T.colors.accentInk, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    sectionHeader: { gap: T.spacing.xs },
    sectionTitle: { color: T.colors.ink, fontFamily: T.fonts.bold, fontSize: T.typography.heading.fontSize, lineHeight: T.typography.heading.lineHeight },
    sectionMeta: { color: T.colors.muted, fontFamily: T.fonts.medium, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    surface: { backgroundColor: T.colors.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: T.colors.line },
    stepRow: { alignItems: 'flex-start', gap: T.spacing.md, paddingHorizontal: T.spacing.lg, paddingVertical: T.spacing.md },
    stepCopy: { flex: 1, gap: T.spacing.xs },
    stepTitle: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
    stepTitleDone: { color: T.colors.muted },
    stepBody: { color: T.colors.inkSoft, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    divider: { height: 1, backgroundColor: T.colors.line, marginHorizontal: T.spacing.lg },
    pressed: { backgroundColor: T.colors.surfaceMuted },
    resetButton: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', paddingHorizontal: T.spacing.sm },
    resetText: { color: T.colors.accentInk, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    placeRow: { alignItems: 'center', gap: T.spacing.md, paddingHorizontal: T.spacing.lg, paddingVertical: T.spacing.md },
    placeCopy: { flex: 1, gap: T.spacing.xs },
    placeName: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
    placeDesc: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    mapButton: { width: 44, height: 44, borderRadius: T.radii.full, alignItems: 'center', justifyContent: 'center', backgroundColor: T.colors.surfaceMuted },
});
