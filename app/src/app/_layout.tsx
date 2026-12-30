import {
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold,
    IBMPlexSansArabic_700Bold,
} from '@expo-google-fonts/ibm-plex-sans-arabic';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastProvider } from '@/components/toast';
import { UpdatingOverlay } from '@/components/UpdatingOverlay';
import { IncomingCallOverlay } from '@/core/calls/IncomingCallOverlay';
import { CallProvider } from '@/core/calls/CallProvider';
import { AuthProvider } from '@/core/auth/AuthProvider';
import { configureNotificationHandler } from '@/core/notifications';
import { checkForPushUpdate } from '@/core/updates';
import { Tokens as T } from '@/design/tokens';
import { LangProvider, useLang } from '@/i18n/LangProvider';

function AppShell() {
    const { ready } = useLang();
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        configureNotificationHandler();
    }, []);

    useEffect(() => {
        if (!ready) return;
        void checkForPushUpdate(setUpdating);
        const subscription = AppState.addEventListener('change', (state) => {
            if (state === 'active') void checkForPushUpdate(setUpdating);
        });
        return () => subscription.remove();
    }, [ready]);

    if (!ready) return <View style={styles.fill} />;
    return (
        <ToastProvider>
            <AuthProvider>
                <CallProvider>
                    <View style={styles.fill}>
                        <Stack
                            screenOptions={{
                                headerShown: false,
                                contentStyle: { backgroundColor: T.colors.background },
                                animation: 'slide_from_right',
                            }}
                        />
                    </View>
                    <IncomingCallOverlay />
                </CallProvider>
            </AuthProvider>
            {updating ? <UpdatingOverlay /> : null}
        </ToastProvider>
    );
}

export default function RootLayout() {
    const [fontsLoaded, fontError] = useFonts({
        IBMPlexSansArabic_400Regular,
        IBMPlexSansArabic_500Medium,
        IBMPlexSansArabic_600SemiBold,
        IBMPlexSansArabic_700Bold,
    });

    if (!fontsLoaded && !fontError) return <View style={styles.fill} />;

    return (
        <SafeAreaProvider>
            <StatusBar style="dark" />
            <LangProvider>
                <AppShell />
            </LangProvider>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    fill: { flex: 1, backgroundColor: T.colors.background },
});
