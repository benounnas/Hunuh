import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { KeyboardCloseButton } from '@/components/KeyboardDismiss';
import { useToast } from '@/components/toast';
import { AppBar, Button, TextField } from '@/components/ui';
import { Tokens as T } from '@/design/tokens';
import { useGroups } from '@/core/groups/GroupsProvider';
import { secure } from '@/core/secure';
import { useLang } from '@/i18n/LangProvider';
import { isApiError } from '@/shared/api/client';
import { createGroup, type GroupSummary } from '@/shared/api/hunah';

function generatePin(): string {
    return String(Math.floor(1000 + Math.random() * 9000));
}

export function AddGroupScreen() {
    const { selectGroup, reload } = useGroups();
    const { t, errorText, isRtl } = useLang();
    const { showToast } = useToast();
    const [name, setName] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [created, setCreated] = useState<{ group: GroupSummary; pin: string } | null>(null);

    const rowDir = { flexDirection: isRtl ? ('row-reverse' as const) : ('row' as const) };
    const align = { textAlign: isRtl ? ('right' as const) : ('left' as const) };

    const submit = useCallback(async () => {
        if (busy) return;
        const clean = name.trim();
        if (!clean) {
            setError(t('group_name_required'));
            return;
        }
        setBusy(true);
        setError('');
        let done = false;
        let lastPinTaken = false;
        for (let attempt = 0; attempt < 5 && !done; attempt += 1) {
            const pin = generatePin();
            try {
                const group = await createGroup({ name: clean, type: 'family', icon: 'family', pin });
                await secure.rememberGroupPin(group.id, pin);
                setCreated({ group, pin });
                selectGroup(group.id);
                void reload().catch(() => undefined);
                done = true;
            } catch (caught) {
                if (isApiError(caught) && caught.code === 'pin_taken') {
                    lastPinTaken = true;
                    continue;
                }
                lastPinTaken = false;
                const code = isApiError(caught) ? caught.code : '';
                if (code === 'group_name_reserved') setError(t('group_name_reserved'));
                else if (code === 'not_admin') setError(t('err_not_admin'));
                else if (code === 'network' || code === 'timeout') setError(t('error_network'));
                else setError(errorText(caught));
                showToast('error', errorText(caught));
                break;
            }
        }
        if (!done && lastPinTaken) setError(t('pin_taken'));
        setBusy(false);
    }, [busy, errorText, name, reload, selectGroup, showToast, t]);

    const copyPin = useCallback(async () => {
        if (!created) return;
        await Clipboard.setStringAsync(created.pin);
        showToast('success', t('copied'));
    }, [created, showToast, t]);

    const goMap = useCallback(() => {
        router.replace('/(app)');
    }, []);

    if (created) {
        return (
            <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
                <ScrollView contentContainerStyle={styles.successContent} showsVerticalScrollIndicator={false}>
                    <View style={styles.iconCircle}>
                        <Ionicons name="checkmark" size={34} color={T.colors.success} />
                    </View>
                    <Text style={styles.successTitle}>{t('group_created_title')}</Text>
                    <Text style={styles.successMessage}>{t('group_created_message', { pin: created.pin })}</Text>
                    <Pressable accessibilityRole="button" onPress={() => void copyPin()} style={({ pressed }) => [styles.copyButton, rowDir, pressed && styles.pressed]}>
                        <Ionicons name="copy-outline" size={20} color={T.colors.ink} />
                        <Text style={styles.copyText}>{t('copy_button')}</Text>
                    </Pressable>
                    <Button label={t('ok')} onPress={goMap} style={styles.continueButton} />
                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
            <AppBar title={t('add_group_title')} onBack={() => router.back()} trailing={<KeyboardCloseButton compact />} />
            <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <ScrollView
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                    onScrollBeginDrag={Keyboard.dismiss}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.headBlock}>
                        <View style={styles.iconCircle}>
                            <Ionicons name="people-outline" size={32} color={T.colors.ink} />
                        </View>
                        <Text style={styles.title}>{t('new_group_title')}</Text>
                        <Text style={styles.description}>{t('new_group_desc')}</Text>
                    </View>

                    <View style={styles.form}>
                        <TextField
                            label={t('group_name_label')}
                            value={name}
                            onChangeText={(value) => {
                                setName(value);
                                if (error) setError('');
                            }}
                            placeholder={t('group_name_placeholder')}
                            editable={!busy}
                            returnKeyType="done"
                            onSubmitEditing={() => void submit()}
                        />
                        {error ? <Text style={[styles.error, align]}>{error}</Text> : null}
                        <Button label={busy ? t('creating_group') : t('create_group_button')} onPress={() => void submit()} busy={busy} disabled={busy} />
                    </View>

                    <View style={styles.joinBlock}>
                        <View style={styles.divider} />
                        <Text style={styles.joinTitle}>{t('have_invite_title')}</Text>
                        <Text style={styles.joinDesc}>{t('have_invite_desc')}</Text>
                        <Pressable
                            accessibilityRole="button"
                            onPress={() => showToast('info', t('join_requires_login'))}
                            style={({ pressed }) => [styles.joinButton, rowDir, pressed && styles.pressed]}
                        >
                            <Ionicons name="key-outline" size={20} color={T.colors.ink} />
                            <Text style={styles.joinButtonText}>{t('join_with_pin')}</Text>
                        </Pressable>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: T.colors.surface },
    fill: { flex: 1 },
    content: { flexGrow: 1, paddingHorizontal: T.spacing.lg, paddingTop: T.spacing.xl, paddingBottom: T.spacing.xxl, gap: T.spacing.xl },
    headBlock: { alignItems: 'center', gap: T.spacing.sm },
    iconCircle: { width: 64, height: 64, borderRadius: T.radii.full, backgroundColor: T.colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
    title: { color: T.colors.ink, fontFamily: T.fonts.bold, fontSize: T.typography.heading.fontSize, lineHeight: T.typography.heading.lineHeight, textAlign: 'center' },
    description: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.body.fontSize, lineHeight: T.typography.body.lineHeight, textAlign: 'center', maxWidth: 300 },
    form: { gap: T.spacing.md },
    error: { color: T.colors.dangerInk, fontFamily: T.fonts.medium, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    joinBlock: { marginTop: 'auto', alignItems: 'center', gap: T.spacing.sm, paddingTop: T.spacing.xl },
    divider: { alignSelf: 'stretch', height: 1, backgroundColor: T.colors.line, marginBottom: T.spacing.sm },
    joinTitle: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight, textAlign: 'center' },
    joinDesc: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight, textAlign: 'center' },
    joinButton: { alignSelf: 'stretch', minHeight: 48, borderRadius: T.radii.sm, backgroundColor: T.colors.surfaceMuted, alignItems: 'center', justifyContent: 'center', gap: T.spacing.sm },
    joinButtonText: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    pressed: { backgroundColor: T.colors.surfacePressed },
    successContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: T.spacing.xl, gap: T.spacing.md },
    successTitle: { color: T.colors.ink, fontFamily: T.fonts.bold, fontSize: T.typography.heading.fontSize, lineHeight: T.typography.heading.lineHeight, textAlign: 'center' },
    successMessage: { color: T.colors.inkSoft, fontFamily: T.fonts.regular, fontSize: T.typography.body.fontSize, lineHeight: T.typography.body.lineHeight, textAlign: 'center' },
    copyButton: { alignItems: 'center', gap: T.spacing.xs, minHeight: 48, paddingHorizontal: T.spacing.lg, borderRadius: T.radii.sm, backgroundColor: T.colors.surfaceMuted },
    copyText: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    continueButton: { alignSelf: 'stretch', marginTop: T.spacing.md },
});
