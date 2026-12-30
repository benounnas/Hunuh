import { Ionicons } from '@expo/vector-icons';
import { AndroidAudioTypePresets, AudioSession, LiveKitRoom, VideoTrack, registerGlobals, useRoomContext, useTracks } from '@livekit/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { ConnectionState, RoomEvent, Track } from 'livekit-client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useToast } from '@/components/toast';
import { Tokens as T } from '@/design/tokens';
import { useAuth } from '@/core/auth/AuthProvider';
import { dismissNativeIncoming, setNativeCallActive, setNativeProximityScreenOff, startNativeRinging, stopNativeRinging } from '@/core/calls/nativeCalls';
import { useLang } from '@/i18n/LangProvider';
import { acceptCall, declineCall, endCall, fetchCall, type CallData } from '@/shared/api/hunah';
import { nameInitial } from '@/shared/utils/format';

let globalsRegistered = false;
function ensureGlobals() {
    if (!globalsRegistered) {
        registerGlobals();
        globalsRegistered = true;
    }
}

export function CallScreen() {
    useKeepAwake();
    const { id, autoAccept } = useLocalSearchParams<{ id: string; autoAccept?: string }>();
    const callId = String(id ?? '');
    const isAutoAccept = autoAccept === '1';
    const insets = useSafeAreaInsets();
    const { user } = useAuth();
    const { t, errorText } = useLang();
    const { showToast } = useToast();
    const [data, setData] = useState<CallData | null>(null);
    const [failure, setFailure] = useState(false);
    const [busy, setBusy] = useState<'accept' | 'decline' | 'end' | null>(null);
    const [audioStarted, setAudioStarted] = useState(false);
    const endedRef = useRef(false);
    const autoAcceptRef = useRef(false);

    useEffect(() => {
        ensureGlobals();
    }, []);

    const load = useCallback(async () => {
        try {
            const next = await fetchCall(callId);
            setData((current) => {
                if (
                    current &&
                    current.call.state === next.call.state &&
                    current.token === next.token &&
                    current.call.video === next.call.video &&
                    current.call.caller_name === next.call.caller_name &&
                    current.call.callee_name === next.call.callee_name
                ) {
                    return current;
                }
                return next;
            });
            setFailure(false);
            return next;
        } catch (caught) {
            setFailure(true);
            showToast('error', errorText(caught));
            return null;
        }
    }, [callId, errorText, showToast]);

    useEffect(() => {
        let active = true;
        let timer: ReturnType<typeof setTimeout> | null = null;
        const tick = async () => {
            if (!active) return;
            const next = await load();
            if (!active) return;
            if (next && ['ended', 'declined', 'missed'].includes(next.call.state)) return;
            const accepted = next?.call.state === 'accepted' && Boolean(next.token);
            timer = setTimeout(() => void tick(), accepted ? 2500 : 450);
        };
        void tick();
        return () => {
            active = false;
            if (timer) clearTimeout(timer);
        };
    }, [load]);

    const state = data?.call.state;
    const isCallee = Boolean(data && user && data.call.callee_id === user.id);
    const otherName = useMemo(() => {
        if (!data) return '';
        const isCaller = user?.id === data.call.caller_id;
        return (isCaller ? data.call.callee_name : data.call.caller_name) ?? '';
    }, [data, user?.id]);

    useEffect(() => {
        if (state !== 'accepted' || data?.token) return;
        void load();
    }, [data?.token, load, state]);

    useEffect(() => {
        if (state === 'ringing' && isCallee && !isAutoAccept) {
            startNativeRinging();
        } else {
            stopNativeRinging();
        }
        if (state && state !== 'ringing') dismissNativeIncoming(callId);
        return () => {
            stopNativeRinging();
        };
    }, [callId, isAutoAccept, isCallee, state]);

    const videoCall = data?.call.video ?? false;
    const hasCallToken = Boolean(data?.token);

    useEffect(() => {
        if (state !== 'accepted' || !hasCallToken) return;
        let active = true;
        const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
        void (async () => {
            try {
                await AudioSession.configureAudio({
                    android: {
                        preferredOutputList: videoCall
                            ? ['bluetooth', 'headset', 'speaker', 'earpiece']
                            : ['bluetooth', 'headset', 'earpiece', 'speaker'],
                        audioTypeOptions: AndroidAudioTypePresets.communication,
                    },
                    ios: { defaultOutput: videoCall ? 'speaker' : 'earpiece' },
                });
            } catch {
                // Keep the default audio configuration when configuration is unavailable.
            }
            try {
                await AudioSession.startAudioSession();
                setNativeCallActive(true);
            } catch {
                if (active) setAudioStarted(true);
                return;
            }
            // Route to the call default before the WebRTC room connects, so audio
            // never leaks to the loudspeaker during the first seconds of a voice call.
            const target = videoCall ? 'speaker' : 'earpiece';
            for (let attempt = 0; attempt < 5 && active; attempt += 1) {
                try {
                    const outputs = await AudioSession.getAudioOutputs();
                    if (outputs.includes('bluetooth') || outputs.includes('headset')) break;
                    if (outputs.includes(target)) {
                        await AudioSession.selectAudioOutput(target);
                        break;
                    }
                } catch {
                    // Output enumeration can be briefly empty after starting the audio session.
                }
                await wait(70);
            }
            if (active) setAudioStarted(true);
        })();
        return () => {
            active = false;
            setNativeProximityScreenOff(false);
            setNativeCallActive(false);
            void AudioSession.stopAudioSession();
        };
    }, [hasCallToken, state, videoCall]);

    useEffect(() => {
        if (!state || !['ended', 'declined', 'missed'].includes(state)) {
            endedRef.current = false;
            return;
        }
        if (endedRef.current) return;
        endedRef.current = true;
        const timer = setTimeout(() => {
            if (router.canGoBack()) router.back();
            else router.replace('/(app)');
        }, 1400);
        return () => clearTimeout(timer);
    }, [state]);

    const accept = useCallback(async () => {
        if (busy) return;
        setBusy('accept');
        stopNativeRinging();
        try {
            const next = await acceptCall(callId);
            dismissNativeIncoming(callId);
            setData(next);
        } catch (caught) {
            showToast('error', errorText(caught));
        } finally {
            setBusy(null);
        }
    }, [busy, callId, errorText, showToast]);

    const decline = useCallback(async () => {
        if (busy) return;
        setBusy('decline');
        stopNativeRinging();
        dismissNativeIncoming(callId);
        try {
            await declineCall(callId).catch(() => undefined);
            if (router.canGoBack()) router.back();
            else router.replace('/(app)');
        } finally {
            setBusy(null);
        }
    }, [busy, callId]);

    const hangUp = useCallback(async () => {
        if (busy) return;
        setBusy('end');
        stopNativeRinging();
        dismissNativeIncoming(callId);
        try {
            await endCall(callId).catch(() => undefined);
            await AudioSession.stopAudioSession().catch(() => undefined);
            if (router.canGoBack()) router.back();
            else router.replace('/(app)');
        } finally {
            setBusy(null);
        }
    }, [busy, callId]);

    useEffect(() => {
        if (!data || !isCallee || state !== 'ringing' || !isAutoAccept || autoAcceptRef.current) return;
        autoAcceptRef.current = true;
        void accept();
    }, [accept, data, isAutoAccept, isCallee, state]);

    if (!data) {
        return (
            <View style={[styles.root, styles.center, { paddingTop: insets.top }]}>
                <StatusBar style="light" />
                {failure ? (
                    <>
                        <Text style={styles.title}>{t('call_failed')}</Text>
                        <Pressable onPress={() => router.back()} style={styles.fallbackButton}>
                            <Text style={styles.fallbackButtonText}>{t('back')}</Text>
                        </Pressable>
                    </>
                ) : (
                    <>
                        <ActivityIndicator size="large" color={T.colors.white} />
                        <Text style={styles.status}>{t('call_connecting')}</Text>
                    </>
                )}
            </View>
        );
    }

    if (state === 'accepted' && data.token && audioStarted) {
        return (
            <LiveKitRoom
                serverUrl={data.url}
                token={data.token}
                connect
                audio={true}
                video={data.call.video}
                onError={() => showToast('error', t('call_failed'))}
            >
                <CallStage
                    name={otherName}
                    videoEnabled={data.call.video}
                    onEnd={() => void hangUp()}
                    ending={busy === 'end'}
                    insets={insets}
                    onRemoteLeft={() => void load()}
                />
            </LiveKitRoom>
        );
    }

    const ended = state === 'ended' || state === 'declined' || state === 'missed';
    const incomingRinging = state === 'ringing' && isCallee;
    const avatarName = otherName || data.call.caller_name || data.call.callee_name || '';

    return (
        <View style={[styles.root, { paddingTop: insets.top + T.spacing.xxxl, paddingBottom: insets.bottom + T.spacing.xxxl }]}>
            <StatusBar style="light" />
            <View style={styles.top}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{nameInitial(avatarName)}</Text>
                </View>
                <Text style={styles.name}>{avatarName}</Text>
                <Text style={styles.status}>
                    {ended
                        ? state === 'declined'
                            ? t('call_declined')
                            : state === 'missed'
                              ? t('call_missed')
                              : t('call_ended')
                        : incomingRinging
                          ? data.call.video
                              ? t('call_incoming_video')
                              : t('call_incoming_voice')
                          : state === 'ringing'
                            ? t('call_ringing', { name: otherName })
                            : state === 'accepted'
                              ? t('call_connecting')
                              : t('call_connecting')}
                </Text>
            </View>

            <View style={styles.controlsRow}>
                {incomingRinging ? (
                    <>
                        <ControlButton icon="call" label={t('call_decline')} background={T.colors.danger} rotate onPress={() => void decline()} busy={busy === 'decline'} />
                        <ControlButton icon="call" label={t('call_accept')} background={T.colors.success} onPress={() => void accept()} busy={busy === 'accept'} />
                    </>
                ) : !ended ? (
                    <ControlButton icon="call" label={t('call_end')} background={T.colors.danger} rotate onPress={() => void hangUp()} busy={busy === 'end'} />
                ) : null}
            </View>
        </View>
    );
}

function CallStage({
    name,
    videoEnabled,
    onEnd,
    ending,
    insets,
    onRemoteLeft,
}: {
    name: string;
    videoEnabled: boolean;
    onEnd: () => void;
    ending: boolean;
    insets: { top: number; bottom: number };
    onRemoteLeft: () => void;
}) {
    const room = useRoomContext();
    const tracks = useTracks([Track.Source.Camera]);
    const [micOn, setMicOn] = useState(true);
    const [cameraOn, setCameraOn] = useState(videoEnabled);
    const [speakerOn, setSpeakerOn] = useState(videoEnabled);
    const [externalKind, setExternalKind] = useState<'bluetooth' | 'headset' | null>(null);
    const [connected, setConnected] = useState(room.state === ConnectionState.Connected);
    const externalKindRef = useRef<'bluetooth' | 'headset' | null>(null);
    const outputsInitializedRef = useRef(false);
    const { t } = useLang();
    const remoteTrack = tracks.find((track) => !track.participant.isLocal);
    const localTrack = tracks.find((track) => track.participant.isLocal);

    useEffect(() => {
        const onStateChanged = (state: ConnectionState) => setConnected(state === ConnectionState.Connected);
        const onRemoteDisconnected = () => onRemoteLeft();
        room.on(RoomEvent.ConnectionStateChanged, onStateChanged);
        room.on(RoomEvent.ParticipantDisconnected, onRemoteDisconnected);
        return () => {
            room.off(RoomEvent.ConnectionStateChanged, onStateChanged);
            room.off(RoomEvent.ParticipantDisconnected, onRemoteDisconnected);
        };
    }, [onRemoteLeft, room]);

    useEffect(() => {
        let active = true;
        const syncOutputs = async () => {
            try {
                const outputs = await AudioSession.getAudioOutputs();
                if (!active) return;
                const kind: 'bluetooth' | 'headset' | null = outputs.includes('bluetooth')
                    ? 'bluetooth'
                    : outputs.includes('headset')
                      ? 'headset'
                      : null;
                const previous = externalKindRef.current;
                if (kind && previous !== kind) {
                    externalKindRef.current = kind;
                    setExternalKind(kind);
                    setSpeakerOn(false);
                    // Signal and Telegram auto-switch to a headset as soon as it connects.
                    if (outputs.includes(kind)) await AudioSession.selectAudioOutput(kind).catch(() => undefined);
                } else if (!kind && previous !== null) {
                    externalKindRef.current = null;
                    setExternalKind(null);
                    const target = videoEnabled ? 'speaker' : 'earpiece';
                    setSpeakerOn(target === 'speaker');
                    await AudioSession.selectAudioOutput(target).catch(() => undefined);
                } else if (!outputsInitializedRef.current) {
                    outputsInitializedRef.current = true;
                    if (!kind) {
                        const target = videoEnabled ? 'speaker' : 'earpiece';
                        if (outputs.includes(target)) await AudioSession.selectAudioOutput(target).catch(() => undefined);
                    }
                }
            } catch {
                // Output enumeration is best effort.
            }
        };
        const prime = setTimeout(() => void syncOutputs(), 500);
        const timer = setInterval(() => void syncOutputs(), 1500);
        return () => {
            active = false;
            clearTimeout(prime);
            clearInterval(timer);
        };
    }, [videoEnabled]);

    useEffect(() => {
        const wantProximity = !videoEnabled && !speakerOn && externalKind === null;
        setNativeProximityScreenOff(wantProximity);
        return () => setNativeProximityScreenOff(false);
    }, [externalKind, speakerOn, videoEnabled]);

    const toggleSpeaker = async () => {
        const next = !speakerOn;
        const target = next ? 'speaker' : (externalKind ?? 'earpiece');
        setSpeakerOn(next);
        try {
            await AudioSession.selectAudioOutput(target);
        } catch {
            setSpeakerOn(!next);
        }
    };

    const speakerIcon: keyof typeof Ionicons.glyphMap = speakerOn
        ? 'volume-high'
        : externalKind === 'bluetooth'
          ? 'bluetooth'
          : externalKind === 'headset'
            ? 'headset'
            : 'volume-medium';

    const toggleMic = async () => {
        const next = !micOn;
        setMicOn(next);
        await room.localParticipant.setMicrophoneEnabled(next).catch(() => setMicOn(!next));
    };

    const toggleCamera = async () => {
        const next = !cameraOn;
        setCameraOn(next);
        await room.localParticipant.setCameraEnabled(next).catch(() => setCameraOn(!next));
    };

    return (
        <View style={styles.stage}>
            <StatusBar style="light" />
            {remoteTrack ? (
                <VideoTrack trackRef={remoteTrack} style={StyleSheet.absoluteFill} objectFit="cover" />
            ) : (
                <View style={[styles.center, styles.stageCenter, { paddingTop: insets.top }]}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{nameInitial(name)}</Text>
                    </View>
                    <Text style={styles.name}>{name}</Text>
                    <Text style={styles.status}>{connected ? t('call_in_progress') : t('call_connecting')}</Text>
                </View>
            )}

            {localTrack && cameraOn ? (
                <View style={[styles.localVideo, { top: insets.top + T.spacing.md }]}>
                    <VideoTrack trackRef={localTrack} style={styles.localVideoTrack} objectFit="cover" mirror />
                </View>
            ) : null}

            <View style={[styles.stageTop, { top: insets.top + T.spacing.lg }]} pointerEvents="none">
                <Text style={styles.stageName}>{t('call_with', { name })}</Text>
            </View>

            <View style={[styles.stageControls, { paddingBottom: insets.bottom + T.spacing.xxl, gap: videoEnabled ? T.spacing.lg : T.spacing.xxl }]}>
                <ControlButton icon={micOn ? 'mic' : 'mic-off'} label={micOn ? t('call_mute') : t('call_unmute')} background={micOn ? T.colors.onPrimaryMuted : T.colors.white} color={micOn ? T.colors.white : T.colors.ink} onPress={() => void toggleMic()} />
                {videoEnabled ? (
                    <ControlButton
                        icon={cameraOn ? 'videocam' : 'videocam-off'}
                        label={cameraOn ? t('call_camera_off') : t('call_camera_on')}
                        background={cameraOn ? T.colors.onPrimaryMuted : T.colors.white}
                        color={cameraOn ? T.colors.white : T.colors.ink}
                        onPress={() => void toggleCamera()}
                    />
                ) : null}
                <ControlButton
                    icon={speakerIcon}
                    label={t('call_speaker')}
                    background={speakerOn ? T.colors.white : T.colors.onPrimaryMuted}
                    color={speakerOn ? T.colors.ink : T.colors.white}
                    onPress={() => void toggleSpeaker()}
                />
                <ControlButton icon="call" label={t('call_end')} background={T.colors.danger} rotate onPress={onEnd} busy={ending} />
            </View>
        </View>
    );
}

function ControlButton({
    icon,
    label,
    background,
    color = T.colors.white,
    rotate = false,
    onPress,
    busy = false,
}: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    background: string;
    color?: string;
    rotate?: boolean;
    onPress: () => void;
    busy?: boolean;
}) {
    return (
        <View style={styles.controlCol}>
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={label}
                onPress={onPress}
                disabled={busy}
                style={({ pressed }) => [styles.controlCircle, { backgroundColor: background }, pressed && styles.pressed]}
            >
                {busy ? <ActivityIndicator color={color} /> : <Ionicons name={icon} size={26} color={color} style={rotate ? styles.rotateIcon : undefined} />}
            </Pressable>
            <Text style={styles.controlLabel}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: T.colors.ink, paddingHorizontal: T.spacing.xl, justifyContent: 'space-between' },
    center: { alignItems: 'center', justifyContent: 'center', gap: T.spacing.md },
    stage: { flex: 1, backgroundColor: T.colors.ink },
    stageCenter: { flex: 1, width: '100%' },
    top: { alignItems: 'center', gap: T.spacing.md },
    avatar: { width: 112, height: 112, borderRadius: T.radii.full, backgroundColor: T.colors.accent, alignItems: 'center', justifyContent: 'center', marginBottom: T.spacing.sm },
    avatarText: { color: T.colors.white, fontFamily: T.fonts.bold, fontSize: 44, lineHeight: 56 },
    name: { color: T.colors.white, fontFamily: T.fonts.bold, fontSize: T.typography.heading.fontSize, lineHeight: T.typography.heading.lineHeight, textAlign: 'center' },
    title: { color: T.colors.white, fontFamily: T.fonts.bold, fontSize: T.typography.heading.fontSize, lineHeight: T.typography.heading.lineHeight, textAlign: 'center' },
    status: { color: T.colors.onPrimarySoft, fontFamily: T.fonts.regular, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight, textAlign: 'center' },
    controlsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', gap: T.spacing.xxl },
    stageTop: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
    stageName: { color: T.colors.white, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight, backgroundColor: T.colors.scrim, paddingHorizontal: T.spacing.md, paddingVertical: T.spacing.xs, borderRadius: T.radii.full, overflow: 'hidden' },
    localVideo: { position: 'absolute', right: T.spacing.md, width: 112, height: 164, borderRadius: T.radii.xl, overflow: 'hidden', borderWidth: 2, borderColor: T.colors.white, backgroundColor: T.colors.black, zIndex: 2 },
    localVideoTrack: { flex: 1 },
    stageControls: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: T.spacing.xxl },
    controlCol: { alignItems: 'center', gap: T.spacing.xs, maxWidth: 96 },
    controlCircle: { width: 64, height: 64, borderRadius: T.radii.full, alignItems: 'center', justifyContent: 'center' },
    rotateIcon: { transform: [{ rotate: '135deg' }] },
    pressed: { opacity: 0.8 },
    controlLabel: { color: T.colors.white, fontFamily: T.fonts.medium, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight, textAlign: 'center' },
    fallbackButton: { marginTop: T.spacing.lg, backgroundColor: T.colors.onPrimaryMuted, borderRadius: T.radii.sm, paddingHorizontal: T.spacing.xl, minHeight: 48, justifyContent: 'center' },
    fallbackButtonText: { color: T.colors.white, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
});
