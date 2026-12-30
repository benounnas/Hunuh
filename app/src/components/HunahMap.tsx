import { Camera, GeoJSONSource, Layer, Map, Marker, type LngLatBounds } from '@maplibre/maplibre-react-native';
import NetInfo from '@react-native-community/netinfo';
import { useEffect, useMemo, useState, type Ref } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MemberMarker, SelfMarker } from '@/components/MemberMarker';
import { Tokens as T } from '@/design/tokens';
import { MAP_STYLE_URL, OFFLINE_MAP_STYLE_URL } from '@/shared/api/client';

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
    center,
    zoom = 13,
    route,
    fitBounds,
    recenterTick = 0,
    style,
    attributionPosition,
    cameraRef,
}: {
    markers: MapMarker[];
    self?: { latitude: number; longitude: number } | null;
    center: { latitude: number; longitude: number };
    zoom?: number;
    route?: RouteLine | null;
    fitBounds?: [number, number, number, number] | null;
    recenterTick?: number;
    style?: StyleProp<ViewStyle>;
    attributionPosition?: AttributionPosition;
    cameraRef?: Ref<React.ComponentRef<typeof Camera>>;
}) {
    const insets = useSafeAreaInsets();
    const [offline, setOffline] = useState(false);

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener((state) => {
            setOffline(state.isConnected === false || state.isInternetReachable === false);
        });
        return unsubscribe;
    }, []);

    const mapStyle = offline ? OFFLINE_MAP_STYLE_URL : MAP_STYLE_URL;

    const routeFeature = useMemo(() => {
        if (!route || route.coordinates.length < 2) return null;
        return {
            type: 'Feature' as const,
            properties: {},
            geometry: { type: 'LineString' as const, coordinates: route.coordinates },
        };
    }, [route]);

    const padding = useMemo(
        () => ({ top: insets.top + 128, bottom: insets.bottom + 232, left: 32, right: 32 }),
        [insets.bottom, insets.top],
    );

    const bounds = fitBounds as LngLatBounds | undefined;

    return (
        <View style={[styles.wrap, style]}>
            <Map
                key={mapStyle}
                mapStyle={mapStyle}
                style={styles.map}
                compass={false}
                logo={false}
                attribution={true}
                attributionPosition={attributionPosition ?? { bottom: 160, left: T.spacing.lg }}
                androidView="texture"
            >
                {bounds ? (
                    <Camera key={`fit-${recenterTick}`} bounds={bounds} padding={padding} duration={450} />
                ) : (
                    <Camera ref={cameraRef as never} center={[center.longitude, center.latitude]} zoom={zoom} duration={350} />
                )}
                {routeFeature ? (
                    <GeoJSONSource id="hunah-route" data={routeFeature as never}>
                        <Layer
                            id="hunah-route-casing"
                            type="line"
                            source="hunah-route"
                            beforeId="label-country"
                            layout={{ 'line-cap': 'round', 'line-join': 'round' }}
                            paint={{ 'line-color': T.colors.white, 'line-width': 11 }}
                        />
                        <Layer
                            id="hunah-route-line"
                            type="line"
                            source="hunah-route"
                            beforeId="label-country"
                            layout={{ 'line-cap': 'round', 'line-join': 'round' }}
                            paint={{ 'line-color': T.colors.accent, 'line-width': 6 }}
                        />
                    </GeoJSONSource>
                ) : null}
                {markers.map((marker) => (
                    <Marker
                        key={marker.id}
                        id={`marker-${marker.id}`}
                        lngLat={[marker.longitude, marker.latitude]}
                        anchor="bottom"
                        onPress={marker.onPress ? () => marker.onPress?.() : undefined}
                    >
                        <MemberMarker initial={marker.initial} color={marker.color} />
                    </Marker>
                ))}
                {self ? (
                    <Marker id="self-marker" lngLat={[self.longitude, self.latitude]} anchor="center">
                        <SelfMarker />
                    </Marker>
                ) : null}
            </Map>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { flex: 1, overflow: 'hidden', backgroundColor: T.colors.background },
    map: { flex: 1 },
});
