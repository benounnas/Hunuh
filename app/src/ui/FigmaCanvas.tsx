import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Tokens as T } from '@/design/tokens';

/**
 * Renders a Figma frame at its exact 390 px design width and scales it down
 * proportionally so the complete frame fits inside the device safe area.
 * On a 390 x frameHeight viewport with zero insets the scale is 1, so every
 * node lands on its exact Figma coordinates.
 */
export function FigmaCanvas({
    width: designWidth,
    height: designHeight,
    children,
}: PropsWithChildren<{ width: number; height: number }>) {
    const { width: windowWidth, height: windowHeight } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const availableWidth = Math.max(0, windowWidth - insets.left - insets.right);
    const availableHeight = Math.max(0, windowHeight - insets.top - insets.bottom);
    const scale = Math.min(1, availableWidth / designWidth, availableHeight / designHeight);
    const scaledWidth = designWidth * scale;
    const scaledHeight = designHeight * scale;

    return (
        <ScrollView
            style={styles.scroll}
            contentContainerStyle={[
                styles.scrollContent,
                {
                    paddingTop: insets.top,
                    paddingBottom: insets.bottom,
                    paddingLeft: insets.left,
                    paddingRight: insets.right,
                },
            ]}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
        >
            <View style={{ width: scaledWidth, height: scaledHeight, backgroundColor: T.colors.background }}>
                <View
                    style={[
                        styles.canvas,
                        {
                            width: designWidth,
                            height: designHeight,
                            transform: [{ scale }],
                        },
                    ]}
                >
                    {children}
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scroll: { flex: 1, backgroundColor: T.colors.background },
    scrollContent: {
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: T.colors.background,
    },
    canvas: { transformOrigin: 'top left' },
});
