import * as Location from 'expo-location';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { AppState } from 'react-native';

import { useAuth } from '@/core/auth/AuthProvider';
import { parsePushData, subscribePushActions, syncPushRegistration, pushTokenRefresh } from '@/core/notifications';
import { secure } from '@/core/secure';
import {
    isTrackingRegistered,
    postCoordinates,
    postCurrentLocation,
    startTracking,
    stopTracking,
} from '@/core/tracking';
import { useLang } from '@/i18n/LangProvider';
import { setApiConfig } from '@/shared/api/client';
import {
    fetchGroupLocations,
    fetchGroups,
    reportDeviceState,
    setSharingPaused,
    updatePushToken,
    type GroupLocationsData,
    type GroupSummary,
    type MemberPayload,
} from '@/shared/api/hunah';

const POLL_MS = 5000;

type GroupsContextValue = {
    groups: GroupSummary[];
    isSuperAdmin: boolean;
    groupId: number | null;
    currentGroup: GroupSummary | null;
    data: GroupLocationsData | null;
    members: MemberPayload[];
    loading: boolean;
    refreshing: boolean;
    error: unknown;
    selectGroup: (id: number) => void;
    reload: () => Promise<void>;
    refreshLocations: () => Promise<void>;
    myMember: MemberPayload | null;
    memberById: (id: number) => MemberPayload | undefined;
    pauseSharing: () => Promise<void>;
    resumeSharing: () => Promise<void>;
    runTrackingSupervisor: (forceActive?: boolean) => Promise<void>;
};

const GroupsContext = createContext<GroupsContextValue | null>(null);

export function GroupsProvider({ children }: PropsWithChildren) {
    const { user, token, refreshUser } = useAuth();
    const { lang } = useLang();
    const [groups, setGroups] = useState<GroupSummary[]>([]);
    const [isSuperAdmin, setIsSuperAdmin] = useState(false);
    const [groupId, setGroupId] = useState<number | null>(null);
    const groupIdRef = useRef<number | null>(null);
    const [data, setData] = useState<GroupLocationsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<unknown>(null);
    const pausedRef = useRef(false);
    const active = Boolean(user && token);

    useEffect(() => {
        pausedRef.current = Boolean(user?.sharing_paused);
    }, [user?.sharing_paused]);

    useEffect(() => {
        groupIdRef.current = groupId;
    }, [groupId]);

    const loadGroups = useCallback(async () => {
        const result = await fetchGroups();
        setGroups(result.groups);
        setIsSuperAdmin(result.is_super_admin);
        const stored = Number((await secure.getGroupId()) ?? '0');
        const wanted = groupIdRef.current ?? (stored || null);
        const next = result.groups.find((group) => group.id === wanted)?.id ?? result.groups[0]?.id ?? null;
        groupIdRef.current = next;
        setGroupId(next);
        if (next !== null) void secure.setGroupId(String(next));
        return { result, next };
    }, []);

    const refreshLocations = useCallback(async () => {
        const currentId = groupIdRef.current;
        if (!currentId) {
            setData(null);
            return;
        }
        const next = await fetchGroupLocations(currentId);
        setData(next);
        setError(null);
    }, []);

    const reload = useCallback(async () => {
        if (!active) return;
        setRefreshing(true);
        try {
            const { next } = await loadGroups();
            groupIdRef.current = next;
            await refreshLocations();
        } catch (caught) {
            setError(caught);
        } finally {
            setRefreshing(false);
            setLoading(false);
        }
    }, [active, loadGroups, refreshLocations]);

    const selectGroup = useCallback((id: number) => {
        setGroupId(id);
        groupIdRef.current = id;
        setData(null);
        setLoading(true);
        setError(null);
        void secure.setGroupId(String(id));
        void fetchGroupLocations(id)
            .then((next) => {
                setData(next);
                setError(null);
            })
            .catch((caught) => setError(caught))
            .finally(() => setLoading(false));
    }, []);

    const runTrackingSupervisor = useCallback(
        async (forceActive = false) => {
            if (!active || !user) return;
            try {
                const foreground = await Location.getForegroundPermissionsAsync();
                const background = await Location.getBackgroundPermissionsAsync();
                const services = await Location.hasServicesEnabledAsync();

                if (user.sharing_paused && !forceActive) {
                    await stopTracking();
                    return;
                }
                if (!foreground.granted || !background.granted || !services) {
                    pausedRef.current = true;
                    await stopTracking();
                    const reason = !services ? 'services_off' : !foreground.granted ? 'foreground_denied' : 'background_denied';
                    if (!services) await reportDeviceState('service_off', reason).catch(() => undefined);
                    else await reportDeviceState('permission_off', reason).catch(() => undefined);
                    return;
                }
                const boostUntil = Number((await secure.getBoostUntil()) ?? '0');
                const registered = await isTrackingRegistered();
                if (!registered) await startTracking(boostUntil > Date.now());
                await reportDeviceState('active').catch(() => undefined);
            } catch {
                await reportDeviceState('service_off').catch(() => undefined);
            }
        },
        [active, user],
    );

    useEffect(() => {
        if (!active) return;
        let cancelled = false;
        void (async () => {
            setLoading(true);
            try {
                const { next } = await loadGroups();
                if (cancelled) return;
                groupIdRef.current = next;
                if (next !== null) {
                    const nextData = await fetchGroupLocations(next);
                    if (!cancelled) setData(nextData);
                }
            } catch (caught) {
                if (!cancelled) setError(caught);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [active, loadGroups]);

    useEffect(() => {
        if (!active || groupId === null) return;
        const timer = setInterval(() => {
            if (AppState.currentState !== 'active') return;
            void refreshLocations().catch(() => undefined);
        }, POLL_MS);
        return () => clearInterval(timer);
    }, [active, groupId, refreshLocations]);

    useEffect(() => {
        if (!active || !token) return;
        let cancelled = false;
        let watcher: Location.LocationSubscription | null = null;

        void (async () => {
            setApiConfig({ token });
            await runTrackingSupervisor();
            const foreground = await Location.getForegroundPermissionsAsync().catch(() => null);
            if (foreground?.granted && !user?.sharing_paused) {
                void postCurrentLocation();
                watcher = await Location.watchPositionAsync(
                    { accuracy: Location.Accuracy.Balanced, timeInterval: 15000, distanceInterval: 10 },
                    (position) => {
                        if (!cancelled && !pausedRef.current) {
                            void postCoordinates(position.coords.latitude, position.coords.longitude, position.coords.accuracy ?? null);
                        }
                    },
                ).catch(() => null);
            }
            void syncPushRegistration(lang).catch(() => undefined);
            void refreshLocations().catch(() => undefined);
        })();

        const pushSub = subscribePushActions((action) => {
            if (action.type === 'live_view') {
                if (action.boostUntil && action.boostUntil > Date.now()) {
                    void secure.setBoostUntil(action.boostUntil).then(() => startTracking(true));
                }
            }
        });
        const tokenSub = pushTokenRefresh((nextToken) => {
            void updatePushToken({ token: nextToken, locale: lang }).catch(() => undefined);
        });
        const appSub = AppState.addEventListener('change', (state) => {
            if (state === 'active') {
                void runTrackingSupervisor()
                    .then(() => syncPushRegistration(lang))
                    .then(() => refreshLocations())
                    .catch(() => undefined);
            }
        });

        return () => {
            cancelled = true;
            watcher?.remove();
            pushSub();
            tokenSub.remove();
            appSub.remove();
        };
    }, [active, lang, refreshLocations, runTrackingSupervisor, token, user?.sharing_paused]);

    useEffect(() => {
        if (!active) return;
        void updatePushToken({ locale: lang }).catch(() => undefined);
    }, [active, lang]);

    const pauseSharing = useCallback(async () => {
        await setSharingPaused(true);
        pausedRef.current = true;
        await stopTracking();
        await refreshUser().catch(() => undefined);
        await reload();
    }, [refreshUser, reload]);

    const resumeSharing = useCallback(async () => {
        await setSharingPaused(false);
        pausedRef.current = false;
        await refreshUser().catch(() => undefined);
        await postCurrentLocation();
        await runTrackingSupervisor(true);
        await reload();
    }, [refreshUser, reload, runTrackingSupervisor]);

    const members = useMemo(() => data?.members ?? [], [data]);
    const myMember = useMemo(() => members.find((member) => member.is_self) ?? null, [members]);
    const currentGroup = useMemo(
        () => groups.find((group) => group.id === groupId) ?? data?.group ?? null,
        [data?.group, groupId, groups],
    );
    const memberById = useCallback((id: number) => members.find((member) => member.id === id), [members]);

    const value = useMemo<GroupsContextValue>(
        () => ({
            groups,
            isSuperAdmin,
            groupId,
            currentGroup,
            data,
            members,
            loading,
            refreshing,
            error,
            selectGroup,
            reload,
            refreshLocations,
            myMember,
            memberById,
            pauseSharing,
            resumeSharing,
            runTrackingSupervisor,
        }),
        [
            currentGroup,
            data,
            error,
            groupId,
            groups,
            isSuperAdmin,
            loading,
            memberById,
            members,
            myMember,
            pauseSharing,
            refreshing,
            refreshLocations,
            reload,
            resumeSharing,
            runTrackingSupervisor,
            selectGroup,
        ],
    );

    return <GroupsContext.Provider value={value}>{children}</GroupsContext.Provider>;
}

export function useGroups(): GroupsContextValue {
    const value = useContext(GroupsContext);
    if (!value) throw new Error('GroupsProvider missing');
    return value;
}

export function parseLivePush(data: Record<string, unknown>) {
    return parsePushData(data);
}
