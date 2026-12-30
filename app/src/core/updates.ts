import * as Updates from 'expo-updates';
import { Platform } from 'react-native';

let checking = false;

/**
 * Checks the Expo Updates server for a newer JS bundle. When one exists, the updater
 * reports that an update is being applied and reloads the app after the download.
 */
export async function checkForPushUpdate(onUpdating: (updating: boolean) => void): Promise<void> {
    if (__DEV__ || Platform.OS === 'web' || checking) return;
    if (!Updates.isEnabled) return;
    checking = true;
    try {
        const update = await Updates.checkForUpdateAsync();
        if (!update.isAvailable) return;
        onUpdating(true);
        await Updates.fetchUpdateAsync();
        await Updates.reloadAsync();
    } catch {
        onUpdating(false);
    } finally {
        checking = false;
    }
}
