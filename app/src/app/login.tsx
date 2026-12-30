import { Redirect } from 'expo-router';
import { View } from 'react-native';

import { LoadingView } from '@/components/ui';
import { useAuth } from '@/core/auth/AuthProvider';
import { Tokens as T } from '@/design/tokens';
import { LoginScreen } from '@/screens/LoginScreen';

export default function LoginRoute() {
    const { user, token, booting, pendingChallenge } = useAuth();
    if (booting) {
        return (
            <View style={{ flex: 1, backgroundColor: T.colors.surface }}>
                <LoadingView />
            </View>
        );
    }
    if (pendingChallenge) return <Redirect href="/group-pin" />;
    if (user && token) return <Redirect href="/(app)" />;
    return <LoginScreen />;
}
