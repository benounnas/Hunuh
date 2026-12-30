import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { GroupSwitcherModal } from '@/components/GroupSwitcherModal';
import { useToast } from '@/components/toast';
import { Toggle } from '@/components/ui';
import { Tokens as T } from '@/design/tokens';
import { useAuth } from '@/core/auth/AuthProvider';
import { useGroups } from '@/core/groups/GroupsProvider';
import { secure } from '@/core/secure';
import { useLang } from '@/i18n/LangProvider';
import { nameInitial } from '@/shared/utils/format';

export function SettingsScreen() {
    const insets = useSafeAreaInsets();
    const { user, logout, refreshUser } = useAuth();
    const { groups, currentGroup, pauseSharing, resumeSharing, isSuperAdmin } = useGroups();
    const { t, lang, setLang, errorText, isRtl } = useLang();
    const { showToast } = useToast();
    const [sharingBusy, setSharingBusy] = useState(false);
    const [alerts, setAlerts] = useState(true);
    const [pins, setPins] = useState<Record<string, string>>({});
    const [switcherOpen, setSwitcherOpen] = useState(false);
    const [languageOpen, setLanguageOpen] = useState(false);
    const [logoutOpen, setLogoutOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    useEffect(() => {
        void secure.getAlertsEnabled().then((value) => {
            if (value !== null) setAlerts(value === '1');
        });
    }, []);

    useFocusEffect(
        useCallback(() => {
            void secure.getGroupPins().then(setPins);
        }, [currentGroup?.id]),
    );

    const activeGroup = currentGroup ?? groups[0] ?? null;
    const isAdmin = Boolean(isSuperAdmin || user?.is_super_admin || groups.some((group) => group.is_admin));
    const invitePin = activeGroup ? pins[String(activeGroup.id)] : undefined;
    const rowDir = { flexDirection: isRtl ? ('row-reverse' as const) : ('row' as const) };
    const align = { textAlign: isRtl ? ('right' as const) : ('left' as const) };
    const chevronName = isRtl ? 'chevron-back' : 'chevron-forward';

    const toggleSharing = useCallback(
        async (nextValue: boolean) => {
            if (sharingBusy) return;
            setSharingBusy(true);
            try {
                if (nextValue) await resumeSharing();
                else await pauseSharing();
                await refreshUser().catch(() => undefined);
            } catch (caught) {
                showToast('error', errorText(caught));
            } finally {
                setSharingBusy(false);
            }
        },
        [errorText, pauseSharing, refreshUser, resumeSharing, sharingBusy, showToast],
    );

    const toggleAlerts = useCallback((next: boolean) => {
        setAlerts(next);
        void secure.setAlertsEnabled(next);
    }, []);

    const copyInvite = useCallback(async () => {
        if (!invitePin) {
            showToast('warning', t('pin_hidden'));
            return;
        }
        await Clipboard.setStringAsync(invitePin);
        showToast('success', t('copied'));
    }, [invitePin, showToast, t]);

    const doLogout = useCallback(async () => {
        if (loggingOut) return;
        setLoggingOut(true);
        try {
            await logout();
            setLogoutOpen(false);
            router.replace('/login');
        } finally {
            setLoggingOut(false);
        }
    }, [logout, loggingOut]);

    const groupsCount = useMemo(() => groups.length, [groups.length]);
    const sharingActive = !user?.sharing_paused;

    return (
        <View style={styles.root}>
            <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + T.spacing.lg }]} showsVerticalScrollIndicator={false}>
                <Text style={[styles.pageTitle, align]}>{t('settings_title')}</Text>

                <View style={styles.profileSection}>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={t('profile_title')}
                        onPress={() => router.push('/(app)/profile')}
                        style={({ pressed }) => [styles.profileRow, rowDir, pressed && styles.pressed]}
                    >
                        <View style={styles.profileAvatar}>
                            <Text style={styles.profileAvatarText}>{nameInitial(user?.name ?? '')}</Text>
                        </View>
                        <View style={styles.profileCopy}>
                            <Text numberOfLines={1} style={[styles.profileName, align]}>{user?.name ?? ''}</Text>
                            {user?.email ? (
                                <Text numberOfLines={1} style={[styles.profileIdentifier, align]}>{user.email}</Text>
                            ) : null}
                            {user?.phone ? (
                                <Text numberOfLines={1} style={[styles.profileIdentifier, align]}>{user.phone}</Text>
                            ) : null}
                            {!user?.email && !user?.phone ? (
                                <Text numberOfLines={1} style={[styles.profileIdentifier, align]}>{user?.identifier ?? ''}</Text>
                            ) : null}
                            {activeGroup?.name ? (
                                <Text numberOfLines={1} style={[styles.groupName, align]}>{activeGroup.name}</Text>
                            ) : null}
                        </View>
                        <View style={styles.profileTrailing}>
                            <Ionicons name={isRtl ? 'chevron-back' : 'chevron-forward'} size={20} color={T.colors.muted} />
                        </View>
                    </Pressable>
                </View>

                <View style={styles.sectionBlock}>
                    <Text style={[styles.sectionLabel, align]}>{t('location_family_section')}</Text>
                    <View style={styles.surface}>
                        <View style={[styles.row, rowDir]}>
                            <View style={styles.rowCopy}>
                                <Text style={[styles.rowTitle, align]}>{t('live_sharing')}</Text>
                                <Text style={[styles.rowSubtitle, align]}>{t('visible_to_family', { group: activeGroup?.name ?? '' })}</Text>
                            </View>
                            {sharingBusy ? <ActivityIndicator size="small" color={T.colors.success} /> : null}
                            <Toggle value={sharingActive} onValueChange={(next) => void toggleSharing(next)} disabled={sharingBusy} accessibilityLabel={t('live_sharing')} />
                        </View>
                        <View style={styles.divider} />
                        <Pressable
                            accessibilityRole="button"
                            onPress={() => {
                                if (isAdmin) router.push('/(app)/admin');
                                else setSwitcherOpen(true);
                            }}
                            style={({ pressed }) => [styles.row, rowDir, pressed && styles.pressed]}
                        >
                            <View style={styles.rowCopy}>
                                <Text style={[styles.rowTitle, align]}>{t('families_groups')}</Text>
                                <Text style={[styles.rowSubtitle, align]}>{t('families_groups_meta', { count: groupsCount })}</Text>
                            </View>
                            <Ionicons name={chevronName} size={20} color={T.colors.muted} />
                        </Pressable>
                        {isAdmin && activeGroup ? (
                            <>
                                <View style={styles.divider} />
                                <View style={[styles.row, rowDir]}>
                                    <Pressable
                                        accessibilityRole="button"
                                        onPress={() => router.push('/(app)/admin')}
                                        style={styles.rowCopy}
                                    >
                                        <View style={[styles.inviteTitleRow, rowDir]}>
                                            <Text style={[styles.rowTitle, align]}>{t('admin_only_group_pin')}</Text>
                                            <View style={styles.adminBadge}>
                                                <Text style={styles.adminBadgeText}>{t('invite_code_admin')}</Text>
                                            </View>
                                        </View>
                                        <Text style={[styles.rowSubtitle, align]}>{invitePin ?? t('pin_hidden_hint')}</Text>
                                    </Pressable>
                                    <Pressable
                                        accessibilityRole="button"
                                        accessibilityLabel={t('copy_button')}
                                        onPress={() => void copyInvite()}
                                        style={({ pressed }) => [styles.copyButton, rowDir, pressed && styles.pressed]}
                                    >
                                        <Ionicons name="copy-outline" size={18} color={T.colors.ink} />
                                        <Text style={styles.copyText}>{t('copy_button')}</Text>
                                    </Pressable>
                                </View>
                            </>
                        ) : null}
                        <View style={styles.divider} />
                        <Pressable
                            accessibilityRole="button"
                            onPress={() => router.push('/(app)/offline-maps')}
                            style={({ pressed }) => [styles.row, rowDir, pressed && styles.pressed]}
                        >
                            <View style={styles.rowCopy}>
                                <Text style={[styles.rowTitle, align]}>{t('offline_maps')}</Text>
                                <Text style={[styles.rowSubtitle, align]}>{t('offline_maps_subtitle')}</Text>
                            </View>
                            <Ionicons name={chevronName} size={20} color={T.colors.muted} />
                        </Pressable>
                    </View>
                </View>

                <View style={styles.sectionBlock}>
                    <Text style={[styles.sectionLabel, align]}>{t('language_alerts_section')}</Text>
                    <View style={styles.surface}>
                        <Pressable
                            accessibilityRole="button"
                            onPress={() => setLanguageOpen(true)}
                            style={({ pressed }) => [styles.row, rowDir, pressed && styles.pressed]}
                        >
                            <Text style={[styles.rowTitle, styles.flexOne, align]}>{t('app_language')}</Text>
                            <View style={[styles.languageValue, rowDir]}>
                                <Ionicons name="globe-outline" size={20} color={T.colors.muted} />
                                <Text style={styles.languageText}>{lang === 'ar' ? t('language_arabic') : t('language_french')}</Text>
                                <Ionicons name={chevronName} size={18} color={T.colors.muted} />
                            </View>
                        </Pressable>
                        <View style={styles.divider} />
                        <View style={[styles.row, rowDir]}>
                            <View style={styles.rowCopy}>
                                <Text style={[styles.rowTitle, align]}>{t('arrival_alerts')}</Text>
                                <Text style={[styles.rowSubtitle, align]}>{t('arrival_alerts_subtitle')}</Text>
                            </View>
                            <Toggle value={alerts} onValueChange={toggleAlerts} accessibilityLabel={t('arrival_alerts')} />
                        </View>
                        <View style={styles.divider} />
                        <Pressable accessibilityRole="button" onPress={() => router.push('/(app)/guide')} style={({ pressed }) => [styles.row, rowDir, pressed && styles.pressed]}>
                            <Text style={[styles.rowTitle, styles.flexOne, align]}>{t('guide_help')}</Text>
                            <Ionicons name={chevronName} size={20} color={T.colors.muted} />
                        </Pressable>
                    </View>
                </View>

                <View style={styles.logoutSection}>
                    <Pressable accessibilityRole="button" onPress={() => setLogoutOpen(true)} style={({ pressed }) => [styles.logoutRow, pressed && styles.pressed]}>
                        <Text style={styles.logoutText}>{t('logout_button')}</Text>
                    </Pressable>
                </View>
            </ScrollView>

            <GroupSwitcherModal
                visible={switcherOpen}
                onClose={() => setSwitcherOpen(false)}
                onAddGroup={() => {
                    setSwitcherOpen(false);
                    router.push('/(app)/add-group');
                }}
            />

            <Modal visible={languageOpen} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setLanguageOpen(false)}>
                <Pressable style={styles.modalScrim} onPress={() => setLanguageOpen(false)}>
                    <View style={[styles.languageSheet, { paddingBottom: insets.bottom + T.spacing.lg }]}>
                        <Text style={[styles.languageSheetTitle, align]}>{t('app_language')}</Text>
                        {(['ar', 'fr'] as const).map((code, index) => (
                            <View key={code}>
                                <Pressable
                                    accessibilityRole="button"
                                    onPress={() => {
                                        setLang(code);
                                        setLanguageOpen(false);
                                    }}
                                    style={({ pressed }) => [styles.languageRow, rowDir, pressed && styles.pressed]}
                                >
                                    <Text style={styles.languageRowText}>{code === 'ar' ? t('language_arabic') : t('language_french')}</Text>
                                    {lang === code ? <Ionicons name="checkmark" size={22} color={T.colors.accent} /> : null}
                                </Pressable>
                                {index === 0 ? <View style={styles.divider} /> : null}
                            </View>
                        ))}
                    </View>
                </Pressable>
            </Modal>

            <ConfirmDialog
                visible={logoutOpen}
                title={t('logout_confirm_title')}
                message={t('logout_confirm_message')}
                confirmLabel={t('logout_confirm_ok')}
                cancelLabel={t('cancel')}
                danger
                busy={loggingOut}
                onConfirm={() => void doLogout()}
                onCancel={() => setLogoutOpen(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: T.colors.surface },
    content: { flexGrow: 1, paddingBottom: T.spacing.xxl },
    pageTitle: { color: T.colors.ink, fontFamily: T.fonts.bold, fontSize: T.typography.heading.fontSize, lineHeight: T.typography.heading.lineHeight, paddingHorizontal: T.spacing.lg, paddingBottom: T.spacing.md },
    profileSection: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: T.colors.line, backgroundColor: T.colors.surface },
    profileRow: { alignItems: 'center', gap: T.spacing.md, paddingHorizontal: T.spacing.lg, paddingVertical: T.spacing.md, minHeight: 86 },
    profileAvatar: { width: 48, height: 48, borderRadius: T.radii.full, backgroundColor: T.colors.ink, alignItems: 'center', justifyContent: 'center' },
    profileAvatarText: { color: T.colors.white, fontFamily: T.fonts.bold, fontSize: T.typography.markerInitial.fontSize, lineHeight: T.typography.markerInitial.lineHeight },
    profileCopy: { flex: 1, gap: T.spacing.xs },
    profileName: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.heading.fontSize, lineHeight: T.typography.heading.lineHeight },
    profileIdentifier: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    groupName: { color: T.colors.accent, fontFamily: T.fonts.semibold, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    profileTrailing: { alignItems: 'center', justifyContent: 'center' },
    sectionBlock: { marginTop: T.spacing.xl },
    sectionLabel: { color: T.colors.muted, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight, paddingHorizontal: T.spacing.lg, paddingBottom: T.spacing.sm },
    surface: { backgroundColor: T.colors.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: T.colors.line },
    row: { alignItems: 'center', justifyContent: 'space-between', gap: T.spacing.md, minHeight: 64, paddingHorizontal: T.spacing.lg, paddingVertical: T.spacing.md },
    rowCopy: { flex: 1, gap: T.spacing.xs },
    rowTitle: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
    rowSubtitle: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    divider: { height: 1, backgroundColor: T.colors.line, marginHorizontal: T.spacing.lg },
    pressed: { backgroundColor: T.colors.surfaceMuted },
    flexOne: { flex: 1 },
    inviteTitleRow: { alignItems: 'center', gap: T.spacing.sm },
    adminBadge: { backgroundColor: T.colors.accentSoft, borderRadius: T.radii.xs, paddingHorizontal: T.spacing.xs, paddingVertical: T.spacing.px },
    adminBadgeText: { color: T.colors.accentInk, fontFamily: T.fonts.semibold, fontSize: T.typography.labelMedium.fontSize, lineHeight: T.typography.labelMedium.lineHeight },
    copyButton: { flexDirection: 'row', alignItems: 'center', gap: T.spacing.xs, minHeight: 40, paddingHorizontal: T.spacing.sm, borderRadius: T.radii.sm, backgroundColor: T.colors.surfaceMuted },
    copyText: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    languageValue: { alignItems: 'center', gap: T.spacing.xs },
    languageText: { color: T.colors.muted, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    logoutSection: { marginTop: T.spacing.xl, borderTopWidth: 1, borderBottomWidth: 1, borderColor: T.colors.line, backgroundColor: T.colors.surface },
    logoutRow: { minHeight: 60, alignItems: 'center', justifyContent: 'center' },
    logoutText: { color: T.colors.dangerInk, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
    modalScrim: { flex: 1, backgroundColor: T.colors.scrim, justifyContent: 'flex-end' },
    languageSheet: { backgroundColor: T.colors.surface, borderTopLeftRadius: T.radii.xl, borderTopRightRadius: T.radii.xl, paddingTop: T.spacing.lg, gap: T.spacing.xs },
    languageSheetTitle: { color: T.colors.ink, fontFamily: T.fonts.bold, fontSize: T.typography.heading.fontSize, lineHeight: T.typography.heading.lineHeight, paddingHorizontal: T.spacing.lg, paddingBottom: T.spacing.sm },
    languageRow: { alignItems: 'center', justifyContent: 'space-between', minHeight: 56, paddingHorizontal: T.spacing.lg },
    languageRowText: { color: T.colors.ink, fontFamily: T.fonts.medium, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
});
