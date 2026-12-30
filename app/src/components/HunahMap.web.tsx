import { useMemo, type Ref } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { MemberMarker, SelfMarker } from '@/components/MemberMarker';
import { Tokens as T } from '@/design/tokens';
import { FIGMA_MAPS } from '@/figma/assets';

export type MapMarker = {
    id: string;
    latitude: number;
    longitude: number;
    color: string;
    initial: string;
    onPress?: () => void;
};

type RouteLine = { coordinates: [number, number][] };
type AttributionPosition = { top: number; left: number } | { top: number; right: number } | { bottom: number; left: number } | { bottom: number; right: number };

export function HunahMap({
    markers,
    self,
    style,
}: {
    markers: MapMarker[];
    self?: { latitude: number; longitude: number } | null;
    center: { latitude: number; longitude: number };
    zoom?: number;
    route?: RouteLine | null;
    style?: StyleProp<ViewStyle>;
    attributionPosition?: AttributionPosition;
    cameraRef?: Ref<unknown>;
}) {
    const positions = useMemo(() => markers.map((marker, index) => ({ marker, left: 30 + ((index * 27 + 15) % 50), top: 24 + ((index * 23 + 8) % 38) })), [markers]);
    return (
        <View style={[styles.wrap, style]}>
            <SvgXml xml={FIGMA_MAPS['map-home']} width="100%" height="100%" />
            <View style={styles.overlay}>
                {positions.map(({ marker, left, top }) => (
                    <View key={marker.id} style={[styles.marker, { left: `${left}%`, top: `${top}%` }]}>
                        <MemberMarker initial={marker.initial} color={marker.color} />
                    </View>
                ))}
                {self ? (
                    <View style={[styles.marker, { left: '46%', top: '56%' }]}>
                        <SelfMarker />
                    </View>
                ) : null}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { flex: 1, overflow: 'hidden', backgroundColor: T.colors.background },
    overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
    marker: { position: 'absolute' },
});
