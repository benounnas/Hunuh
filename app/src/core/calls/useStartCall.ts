import { router } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import * as Linking from 'expo-linking';

import { useToast } from '@/components/toast';
import { useLang } from '@/i18n/LangProvider';
import { startCall } from '@/shared/api/hunah';
import { googleMapsUrl } from '@/constants/guide';

export function useStartCall() {
    const { showToast } = useToast();
    const { errorText } = useLang();
    const [startingId, setStartingId] = useState<number | null>(null);
    const busyRef = useRef(false);

    const start = useCallback(
        async (memberId: number, video: boolean, groupId?: number | null) => {
            if (busyRef.current) return;
            busyRef.current = true;
            setStartingId(memberId);
            try {
                const call = await startCall(memberId, video, groupId ?? undefined);
                router.push({ pathname: '/call/[id]', params: { id: call.call.id } });
            } catch (caught) {
                showToast('error', errorText(caught));
            } finally {
                busyRef.current = false;
                setStartingId(null);
            }
        },
        [errorText, showToast],
    );

    return { startingId, start };
}

export async function openExternalMaps(latitude: number, longitude: number, onError?: (message: string) => void) {
    try {
        await Linking.openURL(googleMapsUrl(latitude, longitude));
    } catch {
        onError?.('Maps unavailable');
    }
}
