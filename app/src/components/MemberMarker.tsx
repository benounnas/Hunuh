import { StyleSheet, Text, View } from 'react-native';

import { Tokens as T } from '@/design/tokens';

export function MemberMarker({ initial, color, size = 48 }: { initial: string; color: string; size?: number }) {
    return (
        <View pointerEvents="none" style={styles.wrap}>
            <View
                style={[
                    styles.circle,
                    {
                        width: size,
                        height: size,
                        borderRadius: size / 2,
                        borderColor: color,
                    },
                ]}
            >
                <Text style={[styles.initial, { fontSize: Math.round(size * 0.375), lineHeight: Math.round(size * 0.5) }]}>{initial}</Text>
            </View>
            <View style={[styles.tail, { borderTopColor: color }]} />
        </View>
    );
}

export function SelfMarker() {
    return (
        <View pointerEvents="none" style={styles.selfWrap}>
            <View style={styles.selfHalo} />
            <View style={styles.selfDot} />
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { alignItems: 'center' },
    circle: {
        backgroundColor: T.colors.surface,
        borderWidth: 3,
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: T.shadows.shadowMd,
    },
    initial: { color: T.colors.ink, fontFamily: T.fonts.bold, textAlign: 'center', includeFontPadding: false },
    tail: {
        width: 0,
        height: 0,
        marginTop: -1,
        borderLeftWidth: 6,
        borderRightWidth: 6,
        borderTopWidth: 8,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
    },
    selfWrap: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    selfHalo: { position: 'absolute', width: 44, height: 44, borderRadius: T.radii.full, backgroundColor: T.colors.accentSoft, opacity: 0.9 },
    selfDot: {
        width: 16,
        height: 16,
        borderRadius: T.radii.full,
        backgroundColor: T.colors.accent,
        borderWidth: 2,
        borderColor: T.colors.white,
        boxShadow: T.shadows.shadowSm,
    },
});
