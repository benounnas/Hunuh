import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { KeyboardCloseButton } from '@/components/KeyboardDismiss';
import { PinInput } from '@/components/PinInput';
import { useToast } from '@/components/toast';
import { Button } from '@/components/ui';
import { Tokens as T } from '@/design/tokens';
import { useAuth } from '@/core/auth/AuthProvider';
import { useLang } from '@/i18n/LangProvider';

export function GroupPinScreen() {
    const { pendingChallenge, verifyGroupPin, cancelGroupChallenge } = useAuth();
    const { t, errorText } = useLang();
    const { showToast } = useToast();
    const [pin, setPin] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const submittingRef = useRef(false);

    const submit = useCallback(
        async (value: string) => {
            if (submittingRef.current || value.length !== 4) return;
            submittingRef.current = true;
            setBusy(true);
            setError('');
            try {
                await verifyGroupPin(value);
                router.replace('/(app)');
            } catch (caught) {
                const message = errorText(caught);
                setError(message);
                setPin('');
                showToast('error', message);
                const code = caught && typeof caught === 'object' && 'code' in caught ? String((caught as { code?: string }).code ?? '') : '';
                if (code === 'challenge_expired') {
                    cancelGroupChallenge();
                    router.replace('/login');
                }
            } finally {
                submittingRef.current = false;
                setBusy(false);
            }
        },
        [cancelGroupChallenge, errorText, showToast, verifyGroupPin],
    );

    useEffect(() => {
        if (pin.length === 4 && !busy) void submit(pin);
    }, [busy, pin, submit]);

    if (!pendingChallenge) return <Redirect href="/login" />;

    const cancel = () => {
        Keyboard.dismiss();
        cancelGroupChallenge();
        router.replace('/login');
    };

    return (
        <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
            <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <ScrollView
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                    onScrollBeginDrag={Keyboard.dismiss}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.iconWrap}>
                        <Ionicons name="key-outline" size={32} color={T.colors.ink} />
                    </View>
                    <Text style={styles.title}>{t('group_pin_title')}</Text>
                    <Text style={styles.subtitle}>{t('group_pin_subtitle')}</Text>
                    <PinInput value={pin} onChange={(next) => { setPin(next); if (error) setError(''); }} length={4} error={Boolean(error)} autoFocus disabled={busy} />
                    {error ? <Text style={styles.error}>{error}</Text> : null}
                    <KeyboardCloseButton />
                    <View style={styles.buttons}>
                        <Button label={busy ? t('group_pin_verifying') : t('group_pin_join')} onPress={() => void submit(pin)} busy={busy} disabled={pin.length !== 4 || busy} />
                        <Button label={t('cancel')} onPress={cancel} tone="secondary" disabled={busy} />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: T.colors.surface },
    fill: { flex: 1 },
    content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: T.spacing.xl, paddingVertical: T.spacing.xxxl, gap: T.spacing.lg },
    iconWrap: { width: 64, height: 64, borderRadius: T.radii.full, backgroundColor: T.colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
    title: { color: T.colors.ink, fontFamily: T.fonts.bold, fontSize: T.typography.heading.fontSize, lineHeight: T.typography.heading.lineHeight, textAlign: 'center' },
    subtitle: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.body.fontSize, lineHeight: T.typography.body.lineHeight, textAlign: 'center', maxWidth: 280 },
    error: { color: T.colors.dangerInk, fontFamily: T.fonts.medium, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight, textAlign: 'center' },
    buttons: { alignSelf: 'stretch', gap: T.spacing.sm, marginTop: T.spacing.lg },
});
