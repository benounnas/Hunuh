import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { syncNativeCallSession } from '@/core/calls/nativeCalls';
import { deviceLabel } from '@/core/notifications';
import { secure } from '@/core/secure';
import { stopTracking } from '@/core/tracking';
import { disableVpn } from '@/core/vpn';
import { useLang } from '@/i18n/LangProvider';
import { API_URL, onUnauthorized, setApiConfig } from '@/shared/api/client';
import {
    fetchMe,
    loginWithPassword,
    logoutDevice,
    verifyGroupPin as verifyGroupPinRequest,
    type AuthUser,
    type GroupEntry,
} from '@/shared/api/hunah';

type PendingGroupChallenge = { token: string; user: AuthUser };

type AuthContextValue = {
    user: AuthUser | null;
    token: string | null;
    booting: boolean;
    pendingChallenge: PendingGroupChallenge | null;
    login: (identifier: string, password: string) => Promise<{ requiresGroupPin: boolean }>;
    verifyGroupPin: (pin: string) => Promise<GroupEntry>;
    cancelGroupChallenge: () => void;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
    const { lang } = useLang();
    const [user, setUser] = useState<AuthUser | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [booting, setBooting] = useState(true);
    const [pendingChallenge, setPendingChallenge] = useState<PendingGroupChallenge | null>(null);

    const clearSession = useCallback(() => {
        setUser(null);
        setToken(null);
        setPendingChallenge(null);
        setApiConfig({ token: null });
        syncNativeCallSession(null, API_URL);
        void secure.deleteAccountData();
    }, []);

    useEffect(() => {
        const unsubscribe = onUnauthorized(() => clearSession());
        return unsubscribe;
    }, [clearSession]);

    useEffect(() => {
        let active = true;
        void (async () => {
            const [storedToken, storedUser] = await Promise.all([secure.getToken(), secure.getUser()]);
            let cached: AuthUser | null = null;
            try {
                cached = storedToken && storedUser ? (JSON.parse(storedUser) as AuthUser) : null;
            } catch {
                cached = null;
            }
            if (!active) return;
            setApiConfig({ baseUrl: API_URL, token: cached ? storedToken : null });
            syncNativeCallSession(cached ? storedToken : null, API_URL);
            setToken(cached ? storedToken : null);
            setUser(cached);
            setBooting(false);
            if (!cached || !storedToken) return;
            try {
                const fresh = await fetchMe();
                if (!active) return;
                setUser(fresh);
                await secure.setUser(JSON.stringify(fresh));
            } catch {
                // Keep the cached identity when offline; 401 clears it through onUnauthorized.
            }
        })();
        return () => {
            active = false;
        };
    }, []);

    const persistSession = useCallback(async (nextToken: string, nextUser: AuthUser) => {
        setApiConfig({ baseUrl: API_URL, token: nextToken });
        syncNativeCallSession(nextToken, API_URL);
        await secure.setToken(nextToken);
        await secure.setUser(JSON.stringify(nextUser));
        setToken(nextToken);
        setUser(nextUser);
    }, []);

    const login = useCallback(
        async (identifier: string, password: string) => {
            const result = await loginWithPassword(identifier, password, deviceLabel(), lang);
            if (result.requires_group_pin && result.challenge_token) {
                setPendingChallenge({ token: result.challenge_token, user: result.user });
                return { requiresGroupPin: true };
            }
            if (!result.token) {
                throw { status: 422, code: 'invalid_credentials' };
            }
            setPendingChallenge(null);
            await persistSession(result.token, result.user);
            return { requiresGroupPin: false };
        },
        [lang, persistSession],
    );

    const verifyGroupPin = useCallback(
        async (pin: string) => {
            if (!pendingChallenge) throw { status: 422, code: 'challenge_expired' };
            try {
                const result = await verifyGroupPinRequest(pendingChallenge.token, pin, deviceLabel(), lang);
                setPendingChallenge(null);
                await persistSession(result.token, result.user);
                await secure.setGroupId(String(result.group.id));
                await secure.rememberGroupPin(result.group.id, pin);
                return result.group;
            } catch (caught) {
                const code = caught && typeof caught === 'object' && 'code' in caught ? String((caught as { code?: string }).code ?? '') : '';
                if (code === 'challenge_expired') setPendingChallenge(null);
                throw caught;
            }
        },
        [lang, pendingChallenge, persistSession],
    );

    const cancelGroupChallenge = useCallback(() => setPendingChallenge(null), []);

    const refreshUser = useCallback(async () => {
        const fresh = await fetchMe();
        setUser(fresh);
        await secure.setUser(JSON.stringify(fresh));
    }, []);

    const logout = useCallback(async () => {
        await disableVpn().catch(() => undefined);
        await stopTracking();
        await logoutDevice();
        clearSession();
    }, [clearSession]);

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            token,
            booting,
            pendingChallenge,
            login,
            verifyGroupPin,
            cancelGroupChallenge,
            logout,
            refreshUser,
        }),
        [booting, cancelGroupChallenge, login, logout, pendingChallenge, refreshUser, token, user, verifyGroupPin],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
    const value = useContext(AuthContext);
    if (!value) throw new Error('AuthProvider missing');
    return value;
}
