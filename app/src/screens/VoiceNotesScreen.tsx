import { Ionicons } from '@expo/vector-icons';
import { File, Paths } from 'expo-file-system';
import { router, useLocalSearchParams } from 'expo-router';
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useToast } from '@/components/toast';
import { AppBar, EmptyState } from '@/components/ui';
import { Tokens as T } from '@/design/tokens';
import { useAuth } from '@/core/auth/AuthProvider';
import { useLang } from '@/i18n/LangProvider';
import { fetchVoiceNoteAudio, fetchVoiceNotes, sendVoiceNote, type VoiceNotePayload } from '@/shared/api/hunah';
import { formatRelative, formatVoiceDuration } from '@/shared/utils/format';

export function VoiceNotesScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const targetId = Number(id);
    const { user } = useAuth();
    const { t, errorText, isRtl } = useLang();
    const { showToast } = useToast();
    const [notes, setNotes] = useState<VoiceNotePayload[]>([]);
    const [otherName, setOtherName] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [playingId, setPlayingId] = useState<string | null>(null);
    const [startingRecord, setStartingRecord] = useState(false);

    const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
    const recorderState = useAudioRecorderState(recorder, 200);
    const player = useAudioPlayer();
    const playerStatus = useAudioPlayerStatus(player);
    const mountedRef = useRef(true);

    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
        };
    }, []);

    const loadNotes = useCallback(async () => {
        try {
            const result = await fetchVoiceNotes(targetId);
            if (!mountedRef.current) return;
            setNotes(result.notes);
            setOtherName(result.other_user.name);
        } catch (caught) {
            showToast('error', errorText(caught));
        } finally {
            if (mountedRef.current) setLoading(false);
        }
    }, [errorText, showToast, targetId]);

    useEffect(() => {
        void loadNotes();
        const timer = setInterval(() => {
            if (!recorderState.isRecording && !sending) void loadNotes();
        }, 10000);
        return () => clearInterval(timer);
    }, [loadNotes, recorderState.isRecording, sending]);

    useEffect(() => {
        if (playerStatus.didJustFinish) setPlayingId(null);
    }, [playerStatus.didJustFinish]);

    const startRecording = useCallback(async () => {
        if (sending || startingRecord) return;
        setStartingRecord(true);
        try {
            const permission = await requestRecordingPermissionsAsync().catch(() => null);
            if (permission && !permission.granted) {
                showToast('error', t('voice_mic_denied'));
                return;
            }
            await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
            await recorder.prepareToRecordAsync();
            recorder.record();
        } catch {
            showToast('error', t('voice_mic_denied'));
        } finally {
            setStartingRecord(false);
        }
    }, [recorder, sending, showToast, startingRecord, t]);

    const stopAndSend = useCallback(async () => {
        if (sending) return;
        setSending(true);
        try {
            const duration = recorderState.durationMillis || Math.round(recorder.currentTime * 1000);
            await recorder.stop();
            const uri = recorder.uri;
            if (!uri) throw new Error('missing recording');
            if (duration > 60000) {
                showToast('warning', t('voice_too_long'));
                return;
            }
            await sendVoiceNote(targetId, uri, Math.max(100, duration));
            await loadNotes();
        } catch (caught) {
            showToast('error', errorText(caught));
        } finally {
            setSending(false);
            void setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => undefined);
        }
    }, [errorText, loadNotes, recorder, recorderState.durationMillis, sending, showToast, t, targetId]);

    const togglePlay = useCallback(
        async (note: VoiceNotePayload) => {
            if (playingId === note.id && playerStatus.playing) {
                player.pause();
                setPlayingId(null);
                return;
            }
            try {
                const response = await fetchVoiceNoteAudio(note.id);
                const bytes = new Uint8Array(await response.arrayBuffer());
                const file = new File(Paths.cache, `voice-note-${note.id}.m4a`);
                file.write(bytes);
                player.replace(file.uri);
                player.play();
                setPlayingId(note.id);
            } catch (caught) {
                showToast('error', errorText(caught));
            }
        },
        [errorText, player, playingId, playerStatus.playing, showToast],
    );

    const sorted = useMemo(() => [...notes].reverse(), [notes]);
    const rowDir = { flexDirection: isRtl ? ('row-reverse' as const) : ('row' as const) };
    const align = { textAlign: isRtl ? ('right' as const) : ('left' as const) };
    const recording = recorderState.isRecording;

    return (
        <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
            <AppBar title={t('voice_notes_title', { name: otherName || '' })} onBack={() => router.back()} />
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {loading ? (
                    <View style={styles.center}>
                        <ActivityIndicator color={T.colors.accent} />
                    </View>
                ) : sorted.length === 0 ? (
                    <EmptyState icon="mic-outline" title={t('voice_notes_empty')} />
                ) : (
                    <View style={styles.surface}>
                        {sorted.map((note, index) => {
                            const mine = note.sender_id === user?.id;
                            const isPlaying = playingId === note.id && playerStatus.playing;
                            return (
                                <View key={note.id}>
                                    <View style={[styles.row, rowDir]}>
                                        <View style={styles.micIcon}>
                                            <Ionicons name="mic-outline" size={20} color={T.colors.accent} />
                                        </View>
                                        <View style={styles.copy}>
                                            <Text style={[styles.title, align]}>{mine ? t('voice_message_from_me') : otherName || t('voice_notes')}</Text>
                                            <Text style={[styles.meta, align]}>
                                                {formatVoiceDuration(note.duration_ms)}
                                                {note.created_at ? `${isRtl ? '،' : ','} ${formatRelative(note.created_at, t)}` : ''}
                                            </Text>
                                        </View>
                                        <Pressable
                                            accessibilityRole="button"
                                            accessibilityLabel={t('voice_play')}
                                            onPress={() => void togglePlay(note)}
                                            style={({ pressed }) => [styles.playButton, rowDir, pressed && styles.pressed]}
                                        >
                                            <Ionicons name={isPlaying ? 'pause' : 'play'} size={20} color={T.colors.ink} />
                                            <Text style={styles.playText}>{isPlaying ? t('voice_playing') : t('voice_play')}</Text>
                                        </Pressable>
                                    </View>
                                    {index < sorted.length - 1 ? <View style={styles.divider} /> : null}
                                </View>
                            );
                        })}
                    </View>
                )}
            </ScrollView>

            <View style={[styles.footer, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
                {recording ? (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={t('voice_record_stop')}
                        onPress={() => void stopAndSend()}
                        disabled={sending}
                        style={({ pressed }) => [styles.recordButton, rowDir, styles.recordingButton, pressed && styles.pressed]}
                    >
                        {sending ? <ActivityIndicator size="small" color={T.colors.white} /> : <Ionicons name="stop" size={22} color={T.colors.white} />}
                        <Text style={styles.recordText}>
                            {sending ? t('voice_sending') : `${t('voice_recording', { seconds: Math.round(recorderState.durationMillis / 1000) })}`}
                        </Text>
                    </Pressable>
                ) : (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={t('voice_record_start')}
                        onPress={() => void startRecording()}
                        disabled={sending || startingRecord}
                        style={({ pressed }) => [styles.recordButton, rowDir, pressed && styles.pressed]}
                    >
                        {startingRecord ? <ActivityIndicator size="small" color={T.colors.white} /> : <Ionicons name="mic" size={22} color={T.colors.white} />}
                        <Text style={styles.recordText}>{t('voice_record_start')}</Text>
                    </Pressable>
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: T.colors.surface },
    content: { flexGrow: 1, paddingVertical: T.spacing.md },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: T.spacing.xxxl },
    surface: { backgroundColor: T.colors.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: T.colors.line },
    row: { alignItems: 'center', gap: T.spacing.md, minHeight: 72, paddingHorizontal: T.spacing.lg, paddingVertical: T.spacing.md },
    micIcon: { width: 40, height: 40, borderRadius: T.radii.full, backgroundColor: T.colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
    copy: { flex: 1, gap: T.spacing.xs },
    title: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
    meta: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    playButton: { flexDirection: 'row', alignItems: 'center', gap: T.spacing.xs, minHeight: 44, paddingHorizontal: T.spacing.sm, borderRadius: T.radii.sm },
    playText: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    divider: { height: 1, backgroundColor: T.colors.line, marginHorizontal: T.spacing.lg },
    pressed: { backgroundColor: T.colors.surfaceMuted },
    footer: { paddingHorizontal: T.spacing.lg, paddingVertical: T.spacing.md, borderTopWidth: 1, borderTopColor: T.colors.line, backgroundColor: T.colors.surface },
    recordButton: { flex: 1, minHeight: 56, borderRadius: T.radii.full, backgroundColor: T.colors.ink, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: T.spacing.sm, paddingHorizontal: T.spacing.lg },
    recordingButton: { backgroundColor: T.colors.danger },
    recordText: { color: T.colors.white, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
});
