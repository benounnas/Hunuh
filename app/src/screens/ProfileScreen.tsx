import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { KeyboardCloseButton } from '@/components/KeyboardDismiss';
import { useToast } from '@/components/toast';
import { AppBar, Button, TextField } from '@/components/ui';
import { useAuth } from '@/core/auth/AuthProvider';
import { Tokens as T } from '@/design/tokens';
import { useLang } from '@/i18n/LangProvider';
import { updateProfile } from '@/shared/api/hunah';
import { nameInitial } from '@/shared/utils/format';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ProfileScreen() {
    const { user, refreshUser } = useAuth();
    const { t, errorText, isRtl } = useLang();
    const { showToast } = useToast();
    const initialIdentifier = user?.identifier ?? '';
    const initialEmail = user?.email ?? (initialIdentifier.includes('@') ? initialIdentifier : '');
    const initialPhone = user?.phone ?? (initialIdentifier && !initialIdentifier.includes('@') ? initialIdentifier : '');
    const [name, setName] = useState(user?.name ?? '');
    const [email, setEmail] = useState(initialEmail);
    const [phone, setPhone] = useState(initialPhone);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const align = { textAlign: isRtl ? ('right' as const) : ('left' as const) };

    const save = useCallback(async () => {
        if (busy) return;
        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();
        const cleanPhone = phone.replace(/[^0-9]/g, '');
        if (!cleanName) {
            setError(t('admin_member_name_required'));
            return;
        }
        if (!cleanEmail && !cleanPhone) {
            setError(t('profile_contact_required'));
            return;
        }
        if (cleanEmail && !EMAIL_PATTERN.test(cleanEmail)) {
            setError(t('profile_invalid_email'));
            return;
        }
        if (cleanPhone && (cleanPhone.length < 8 || cleanPhone.length > 15)) {
            setError(t('profile_invalid_phone'));
            return;
        }
        setBusy(true);
        setError('');
        try {
            await updateProfile({ name: cleanName, email: cleanEmail || null, phone: cleanPhone || null });
            await refreshUser().catch(() => undefined);
            showToast('success', t('profile_saved'));
            if (router.canGoBack()) router.back();
            else router.replace('/(app)/settings');
        } catch (caught) {
            const message = errorText(caught);
            setError(message);
            showToast('error', message);
        } finally {
            setBusy(false);
        }
    }, [busy, email, errorText, name, phone, refreshUser, showToast, t]);

    return (
        <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
            <AppBar title={t('profile_title')} onBack={() => router.back()} trailing={<KeyboardCloseButton compact />} />
            <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <ScrollView
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                    onScrollBeginDrag={Keyboard.dismiss}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.identity}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>{nameInitial(name || user?.name || '')}</Text>
                        </View>
                        <Text style={[styles.subtitle, align]}>{t('profile_subtitle')}</Text>
                    </View>

                    <View style={styles.form}>
                        <TextField
                            label={t('profile_name_label')}
                            value={name}
                            onChangeText={(value) => {
                                setName(value);
                                if (error) setError('');
                            }}
                            placeholder={t('admin_member_name_placeholder')}
                            editable={!busy}
                            returnKeyType="next"
                        />
                        <TextField
                            label={t('profile_email_label')}
                            value={email}
                            onChangeText={(value) => {
                                setEmail(value);
                                if (error) setError('');
                            }}
                            placeholder={t('profile_email_placeholder')}
                            autoCapitalize="none"
                            autoCorrect={false}
                            keyboardType="email-address"
                            textContentType="emailAddress"
                            editable={!busy}
                        />
                        <TextField
                            label={t('profile_phone_label')}
                            value={phone}
                            onChangeText={(value) => {
                                setPhone(value);
                                if (error) setError('');
                            }}
                            placeholder={t('profile_phone_placeholder')}
                            keyboardType="phone-pad"
                            textContentType="telephoneNumber"
                            editable={!busy}
                        />
                        <View style={[styles.hintRow, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
                            <Ionicons name="information-circle-outline" size={18} color={T.colors.muted} />
                            <Text style={[styles.hint, align]}>{t('profile_contact_hint')}</Text>
                        </View>
                        {error ? <Text style={[styles.error, align]}>{error}</Text> : null}
                        <Button
                            label={busy ? t('profile_saving') : t('profile_save')}
                            onPress={() => void save()}
                            busy={busy}
                            disabled={busy}
                            icon="checkmark-circle-outline"
                        />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: T.colors.surface },
    fill: { flex: 1 },
    content: { flexGrow: 1, paddingHorizontal: T.spacing.lg, paddingTop: T.spacing.xl, paddingBottom: T.spacing.xxxl, gap: T.spacing.xl },
    identity: { alignItems: 'center', gap: T.spacing.sm },
    avatar: { width: 72, height: 72, borderRadius: T.radii.full, backgroundColor: T.colors.ink, alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: T.colors.white, fontFamily: T.fonts.bold, fontSize: T.typography.heading.fontSize, lineHeight: T.typography.heading.lineHeight },
    subtitle: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.body.fontSize, lineHeight: T.typography.body.lineHeight, textAlign: 'center', maxWidth: 320 },
    form: { gap: T.spacing.md },
    hintRow: { alignItems: 'flex-start', gap: T.spacing.xs, paddingHorizontal: T.spacing.px },
    hint: { flex: 1, color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    error: { color: T.colors.dangerInk, fontFamily: T.fonts.medium, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
});
