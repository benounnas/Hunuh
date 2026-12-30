import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { KeyboardCloseButton } from '@/components/KeyboardDismiss';
import { useToast } from '@/components/toast';
import { Button, TextField } from '@/components/ui';
import { Tokens as T } from '@/design/tokens';
import { useAuth } from '@/core/auth/AuthProvider';
import { useLang } from '@/i18n/LangProvider';

export function LoginScreen() {
    const { login } = useAuth();
    const { t, lang, setLang, errorText, isRtl } = useLang();
    const { showToast } = useToast();
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [busy, setBusy] = useState(false);
    const [inlineError, setInlineError] = useState('');

    async function handleLogin() {
        if (busy) return;
        setInlineError('');
        if (!identifier.trim() || password.length < 6) {
            setInlineError(t('login_hint'));
            return;
        }
        setBusy(true);
        try {
            const result = await login(identifier, password);
            if (result.requiresGroupPin) {
                router.push('/group-pin');
            } else {
                router.replace('/(app)');
            }
        } catch (caught) {
            const message = errorText(caught);
            setInlineError(message);
            showToast('error', message);
        } finally {
            setBusy(false);
        }
    }

    const align = { textAlign: isRtl ? ('right' as const) : ('left' as const) };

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
                    <View style={[styles.topRow, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
                        <Text style={styles.wordmark}>{t('app_name')}</Text>
                        <View style={[styles.langRow, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
                            <Pressable onPress={() => setLang('ar')} style={[styles.langChoice, lang === 'ar' && styles.langActive]}>
                                <Text style={[styles.langText, lang === 'ar' && styles.langTextActive]}>{t('language_arabic')}</Text>
                            </Pressable>
                            <Pressable onPress={() => setLang('fr')} style={[styles.langChoice, lang === 'fr' && styles.langActive]}>
                                <Text style={[styles.langText, lang === 'fr' && styles.langTextActive]}>{t('language_french')}</Text>
                            </Pressable>
                        </View>
                    </View>

                    <View style={styles.hero}>
                        <Image
                            source={require('../../assets/logo.png')}
                            style={styles.logoImage}
                            contentFit="contain"
                            accessibilityLabel={t('app_name')}
                        />
                        <Text style={styles.tagline}>{t('login_subtitle')}</Text>
                    </View>

                    <View style={styles.form}>
                        <TextField
                            label={t('login_identifier_label')}
                            value={identifier}
                            onChangeText={setIdentifier}
                            placeholder={t('login_identifier_placeholder')}
                            autoCapitalize="none"
                            autoCorrect={false}
                            keyboardType="email-address"
                            textContentType="username"
                            autoComplete="username"
                            returnKeyType="next"
                            editable={!busy}
                        />
                        <View style={styles.passwordWrap}>
                            <TextField
                                label={t('login_password_label')}
                                value={password}
                                onChangeText={setPassword}
                                placeholder={t('login_password_placeholder')}
                                secureTextEntry={!showPassword}
                                autoCapitalize="none"
                                autoCorrect={false}
                                textContentType="password"
                                autoComplete="password"
                                returnKeyType="done"
                                onSubmitEditing={() => void handleLogin()}
                                editable={!busy}
                                style={styles.passwordField}
                            />
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={t('login_password_label')}
                                onPress={() => setShowPassword((current) => !current)}
                                style={[styles.eyeButton, isRtl ? { left: T.spacing.sm } : { right: T.spacing.sm }]}
                            >
                                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={22} color={T.colors.muted} />
                            </Pressable>
                        </View>
                        {inlineError ? <Text style={[styles.error, align]}>{inlineError}</Text> : null}
                        <Button label={busy ? t('login_submit') : t('login_button')} onPress={() => void handleLogin()} busy={busy} disabled={busy} icon="log-in-outline" />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
            <View pointerEvents="box-none" style={styles.keyboardOverlay}>
                <KeyboardCloseButton />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: T.colors.surface },
    fill: { flex: 1 },
    keyboardOverlay: { position: 'absolute', top: T.spacing.sm, left: 0, right: 0, alignItems: 'center', zIndex: 20 },
    content: { flexGrow: 1, paddingHorizontal: T.spacing.xl, paddingTop: T.spacing.lg, paddingBottom: T.spacing.xxxl, gap: T.spacing.xxl },
    topRow: { alignItems: 'center', justifyContent: 'space-between', gap: T.spacing.sm },
    wordmark: { color: T.colors.ink, fontFamily: T.fonts.bold, fontSize: T.typography.wordmark.fontSize, lineHeight: T.typography.wordmark.lineHeight },
    langRow: { alignItems: 'center', gap: T.spacing.xs },
    langChoice: { minHeight: 44, justifyContent: 'center', paddingHorizontal: T.spacing.sm, borderBottomWidth: 2, borderBottomColor: 'transparent' },
    langActive: { borderBottomColor: T.colors.accent },
    langText: { color: T.colors.muted, fontFamily: T.fonts.medium, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    langTextActive: { color: T.colors.ink, fontFamily: T.fonts.semibold },
    hero: { alignItems: 'center', gap: T.spacing.md, paddingVertical: T.spacing.lg },
    logoImage: { width: 104, height: 134 },
    tagline: { color: T.colors.inkSoft, fontFamily: T.fonts.regular, fontSize: T.typography.body.fontSize, lineHeight: T.typography.body.lineHeight, textAlign: 'center', maxWidth: 280 },
    form: { gap: T.spacing.lg },
    passwordWrap: { position: 'relative' },
    passwordField: { marginTop: 0 },
    eyeButton: { position: 'absolute', bottom: 4, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    error: { color: T.colors.dangerInk, fontFamily: T.fonts.medium, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
});
