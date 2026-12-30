import * as Battery from 'expo-battery';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';

import { secure } from '@/core/secure';
import { postLocation } from '@/shared/api/hunah';
import { setApiConfig } from '@/shared/api/client';

export const LOCATION_TASK = 'hunah-background-location';

async function batteryPercent(): Promise<number | null> {
    try {
        const level = await Battery.getBatteryLevelAsync();
        if (level < 0) return null;
        return Math.round(level * 100);
    } catch {
        return null;
    }
}

export async function postCoordinates(latitude: number, longitude: number, accuracy?: number | null) {
    try {
        const battery = await batteryPercent();
        await postLocation({
            latitude,
            longitude,
            accuracy_m: accuracy ?? null,
            battery,
        });
    } catch {
        // The foreground watcher retries on the next tick.
    }
}

async function sendPosition(position: Location.LocationObject) {
    try {
        const storedToken = await secure.getToken();
        if (!storedToken) return;
        setApiConfig({ token: storedToken });
        await postCoordinates(position.coords.latitude, position.coords.longitude, position.coords.accuracy ?? null);
    } catch {
        // The foreground watcher retries on the next tick.
    }
}

if (Platform.OS !== 'web' && !TaskManager.isTaskDefined(LOCATION_TASK)) {
    TaskManager.defineTask(LOCATION_TASK, async ({ data, error }) => {
        if (error) return;
        const payload = data as { locations?: Location.LocationObject[] } | undefined;
        const latest = payload?.locations?.[payload.locations.length - 1];
        if (!latest) return;
        await sendPosition(latest);
    });
}

export async function postCurrentLocation(): Promise<Location.LocationObject | null> {
    try {
        const permission = await Location.getForegroundPermissionsAsync();
        if (!permission.granted) return null;
        const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        await sendPosition(position);
        return position;
    } catch {
        return null;
    }
}

export async function isTrackingRegistered(): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    try {
        return await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);
    } catch {
        return false;
    }
}

export async function startTracking(boostActive = false): Promise<void> {
    if (Platform.OS === 'web') return;
    try {
        const foreground = await Location.getForegroundPermissionsAsync();
        const background = await Location.getBackgroundPermissionsAsync();
        if (!foreground.granted || !background.granted) return;
        const interval = boostActive ? 15000 : 120000;
        await Location.startLocationUpdatesAsync(LOCATION_TASK, {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: interval,
            deferredUpdatesInterval: interval,
            distanceInterval: 10,
            pausesUpdatesAutomatically: false,
            activityType: Location.ActivityType.Other,
            showsBackgroundLocationIndicator: false,
            foregroundService: {
                notificationTitle: 'هنا',
                notificationBody: 'مشاركة موقعك مع العائلة',
                notificationColor: '#276EF1',
                killServiceOnDestroy: false,
            },
        });
    } catch {
        // Permissions or foreground service unavailable.
    }
}

export async function stopTracking(): Promise<void> {
    if (Platform.OS === 'web') return;
    try {
        if (await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK)) {
            await Location.stopLocationUpdatesAsync(LOCATION_TASK);
        }
    } catch {
        // ignore
    }
}

export async function requestLocationPermissions(): Promise<{ foreground: boolean; background: boolean }> {
    const current = await Location.getForegroundPermissionsAsync();
    const foreground = current.granted ? true : (await Location.requestForegroundPermissionsAsync()).granted;
    if (!foreground) return { foreground: false, background: false };
    const currentBg = await Location.getBackgroundPermissionsAsync();
    let background = currentBg.granted;
    if (!background) {
        const requested = await Location.requestBackgroundPermissionsAsync();
        background = requested.granted;
    }
    return { foreground, background };
}

export async function hasLocationServices(): Promise<boolean> {
    try {
        return await Location.hasServicesEnabledAsync();
    } catch {
        return false;
    }
}

export async function getCurrentCoordinates(): Promise<{ latitude: number; longitude: number } | null> {
    try {
        const permission = await Location.getForegroundPermissionsAsync();
        if (!permission.granted) return null;
        const last = await Location.getLastKnownPositionAsync();
        if (last) return { latitude: last.coords.latitude, longitude: last.coords.longitude };
        const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        return { latitude: current.coords.latitude, longitude: current.coords.longitude };
    } catch {
        return null;
    }
}
