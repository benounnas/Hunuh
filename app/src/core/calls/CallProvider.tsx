import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { parsePushData, subscribePushActions } from '@/core/notifications';

export type IncomingCall = {
    callId: string;
    callerName: string;
    video: boolean;
};

type CallContextValue = {
    incoming: IncomingCall | null;
    dismissIncoming: () => void;
    setIncoming: (incoming: IncomingCall | null) => void;
};

const CallContext = createContext<CallContextValue | null>(null);

export function CallProvider({ children }: PropsWithChildren) {
    const [incoming, setIncoming] = useState<IncomingCall | null>(null);

    useEffect(() => {
        return subscribePushActions((action) => {
            if (action.type === 'incoming_call') {
                setIncoming({
                    callId: action.callId,
                    callerName: action.callerName ?? 'Hunah',
                    video: action.video,
                });
            } else if (action.type === 'call_cancelled') {
                setIncoming((current) => (current && (!action.callId || current.callId === action.callId) ? null : current));
            }
        });
    }, []);

    const dismissIncoming = useCallback(() => setIncoming(null), []);

    const value = useMemo<CallContextValue>(() => ({ incoming, dismissIncoming, setIncoming }), [dismissIncoming, incoming]);
    return <CallContext.Provider value={value}>{children}</CallContext.Provider>;
}

export function useCall(): CallContextValue {
    const value = useContext(CallContext);
    if (!value) throw new Error('CallProvider missing');
    return value;
}

export function parsePushToIncoming(data: Record<string, unknown>): IncomingCall | null {
    const action = parsePushData(data);
    if (!action || action.type !== 'incoming_call') return null;
    return { callId: action.callId, callerName: action.callerName ?? 'Hunah', video: action.video };
}
