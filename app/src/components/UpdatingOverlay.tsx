import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Tokens as T } from '@/design/tokens';
import { useLang } from '@/i18n/LangProvider';

export function UpdatingOverlay() {
    const insets = useSafeAreaInsets();
    const { t } = useLang();
    const [pulse] = useState(() => new Animated.Value(0));

    useEffect(() => {
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(pulse, { toValue: 1, duration: 650, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                Animated.timing(pulse, { toValue: 0, duration: 650, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
            ]),
        );
        loop.start();
        return () => loop.stop();
    }, [pulse]);

    const logoStyle = {
        transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }],
        opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 0.75] }),
    };

    return (
        <View
            accessibilityViewIsModal
            style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
        >
            <Animated.View style={logoStyle}>
                <Image source={require('../../assets/logo.png')} style={styles.logo} contentFit="contain" />
            </Animated.View>
            <Text style={styles.title}>{t('updating_title')}</Text>
            <Text style={styles.subtitle}>{t('updating_subtitle')}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    root: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 100,
        elevation: 100,
        backgroundColor: T.colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        gap: T.spacing.sm,
        paddingHorizontal: T.spacing.xl,
    },
    logo: { width: 104, height: 134 },
    title: {
        marginTop: T.spacing.md,
        color: T.colors.ink,
        fontFamily: T.fonts.bold,
        fontSize: T.typography.heading.fontSize,
        lineHeight: T.typography.heading.lineHeight,
        textAlign: 'center',
    },
    subtitle: {
        color: T.colors.muted,
        fontFamily: T.fonts.regular,
        fontSize: T.typography.body.fontSize,
        lineHeight: T.typography.body.lineHeight,
        textAlign: 'center',
    },
});
