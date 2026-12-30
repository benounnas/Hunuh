import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, Text } from 'react-native';

import { Tokens as T } from '@/design/tokens';
import { useLang } from '@/i18n/LangProvider';
import type { StyleProp, ViewStyle } from 'react-native';

export function useKeyboardVisible(): boolean {
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
        const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
        const show = Keyboard.addListener(showEvent, () => setVisible(true));
        const hide = Keyboard.addListener(hideEvent, () => setVisible(false));
        return () => {
            show.remove();
            hide.remove();
        };
    }, []);
    return visible;
}

export function KeyboardCloseButton({ compact = false, style }: { compact?: boolean; style?: StyleProp<ViewStyle> }) {
    const { t, isRtl } = useLang();
    const visible = useKeyboardVisible();
    if (!visible) return null;
    if (compact) {
        return (
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('keyboard_hide')}
                onPress={() => Keyboard.dismiss()}
                hitSlop={4}
                style={({ pressed }) => [styles.compact, pressed && styles.pressed, style]}
            >
                <Ionicons name="chevron-down" size={22} color={T.colors.ink} />
            </Pressable>
        );
    }
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('keyboard_hide')}
            onPress={() => Keyboard.dismiss()}
            style={({ pressed }) => [styles.pill, { flexDirection: isRtl ? 'row-reverse' : 'row' }, pressed && styles.pressed, style]}
        >
            <Ionicons name="chevron-down-circle-outline" size={20} color={T.colors.ink} />
            <Text style={styles.pillText}>{t('keyboard_hide')}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    compact: { width: 48, height: 48, borderRadius: T.radii.full, backgroundColor: T.colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
    pill: {
        minHeight: 44,
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        gap: T.spacing.xs,
        paddingHorizontal: T.spacing.md,
        borderRadius: T.radii.full,
        backgroundColor: T.colors.surfaceMuted,
    },
    pillText: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    pressed: { backgroundColor: T.colors.surfacePressed },
});
