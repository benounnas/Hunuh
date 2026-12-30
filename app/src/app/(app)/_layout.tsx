import { Redirect, Stack, useSegments } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BottomNav, type NavTab } from '@/components/BottomNav';
import { LoadingView } from '@/components/ui';
import { useAuth } from '@/core/auth/AuthProvider';
import { GroupsProvider } from '@/core/groups/GroupsProvider';
import { TabTransitionProvider, useTabTransition } from '@/core/navigation/TabTransitionProvider';
import { Tokens as T } from '@/design/tokens';

export default function AppLayout() {
    const { user, token, booting, pendingChallenge } = useAuth();

    if (booting) {
        return (
            <View style={{ flex: 1, backgroundColor: T.colors.surface }}>
                <LoadingView />
            </View>
        );
    }
    if (pendingChallenge) return <Redirect href="/group-pin" />;
    if (!user || !token) return <Redirect href="/login" />;

    return (
        <GroupsProvider>
            <TabTransitionProvider>
                <AppStack />
            </TabTransitionProvider>
        </GroupsProvider>
    );
}

function AppStack() {
    const { animationFor } = useTabTransition();
    const segments = useSegments();
    const tabSegment = segments[0] === '(app)' ? (segments as string[])[1] : undefined;
    const activeTab: NavTab | null =
        tabSegment === undefined || tabSegment === 'home-map-full' || tabSegment === 'group-switcher'
            ? 'map'
            : tabSegment === 'settings'
              ? 'settings'
              : tabSegment === 'vpn'
                ? 'vpn'
                : null;

    return (
        <View style={styles.frame}>
            <View style={styles.content}>
                <Stack
                    screenOptions={({ route }) => ({
                        headerShown: false,
                        contentStyle: { backgroundColor: T.colors.background },
                        animation: animationFor(route.name),
                    })}
                />
            </View>
            {activeTab ? <BottomNav active={activeTab} /> : null}
        </View>
    );
}

const styles = StyleSheet.create({
    frame: { flex: 1, backgroundColor: T.colors.background },
    content: { flex: 1 },
});
