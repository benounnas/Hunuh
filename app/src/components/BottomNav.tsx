import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTabTransition, type SlideAnimation } from '@/core/navigation/TabTransitionProvider';
import { Tokens as T } from '@/design/tokens';
import { useLang } from '@/i18n/LangProvider';

export type NavTab = 'map' | 'settings' | 'vpn';

const TABS: { key: NavTab; route: string; labelKey: 'tab_map' | 'tab_settings' | 'tab_vpn'; icon: keyof typeof Ionicons.glyphMap; activeIcon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'settings', route: '/(app)/settings', labelKey: 'tab_settings', icon: 'settings-outline', activeIcon: 'settings' },
    { key: 'map', route: '/(app)', labelKey: 'tab_map', icon: 'map-outline', activeIcon: 'map' },
    { key: 'vpn', route: '/(app)/vpn', labelKey: 'tab_vpn', icon: 'shield-checkmark-outline', activeIcon: 'shield-checkmark' },
];

const TAB_ROUTE_NAME: Record<NavTab, string> = { map: 'index', settings: 'settings', vpn: 'vpn' };

export function BottomNav({ active }: { active: NavTab }) {
    const insets = useSafeAreaInsets();
    const { t, isRtl } = useLang();
    const { setTabAnimation } = useTabTransition();
    // Physical x position of each tab. RTL order is Settings (right), Map (center), VPN (left).
    const physicalX: Record<NavTab, number> = isRtl
        ? { settings: 1, map: 0, vpn: -1 }
        : { settings: -1, map: 0, vpn: 1 };

    const goTo = (tab: (typeof TABS)[number]) => {
        if (tab.key === active) return;
        const animation: SlideAnimation = physicalX[tab.key] > physicalX[active] ? 'slide_from_right' : 'slide_from_left';
        setTabAnimation(TAB_ROUTE_NAME[tab.key], animation);
        // Let the Stack commit the new animation option before the route changes.
        setTimeout(() => router.replace(tab.route as never), 0);
    };

    return (
        <View style={[styles.wrap, { height: 64 + insets.bottom, paddingBottom: insets.bottom }]}>
            <View style={[styles.row, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
                {TABS.map((tab) => {
                    const isActive = tab.key === active;
                    const color = isActive ? T.colors.accent : T.colors.muted;
                    return (
                        <Pressable
                            key={tab.key}
                            accessibilityRole="tab"
                            accessibilityState={{ selected: isActive }}
                            accessibilityLabel={t(tab.labelKey)}
                            onPress={() => goTo(tab)}
                            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
                        >
                            <Ionicons name={isActive ? tab.activeIcon : tab.icon} size={24} color={color} />
                            <Text style={[styles.label, { color }]}>{t(tab.labelKey)}</Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { backgroundColor: T.colors.surface, borderTopWidth: 1, borderTopColor: T.colors.line },
    row: { flex: 1, alignItems: 'stretch' },
    tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
    pressed: { backgroundColor: T.colors.surfaceMuted },
    label: { fontFamily: T.fonts.medium, fontSize: T.typography.labelMedium.fontSize, lineHeight: T.typography.labelMedium.lineHeight },
});
