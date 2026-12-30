import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { KeyboardCloseButton } from '@/components/KeyboardDismiss';
import { MemberRow } from '@/components/MemberRow';
import { useToast } from '@/components/toast';
import { EmptyState } from '@/components/ui';
import { Tokens as T } from '@/design/tokens';
import { openExternalMaps, useStartCall } from '@/core/calls/useStartCall';
import { useGroups } from '@/core/groups/GroupsProvider';
import { useLang } from '@/i18n/LangProvider';
import type { MemberPayload } from '@/shared/api/hunah';
import { normalizeArabic } from '@/shared/utils/format';

export function MemberSearchScreen() {
    const { members, groupId } = useGroups();
    const { t, isRtl } = useLang();
    const { showToast } = useToast();
    const { startingId, start } = useStartCall();
    const [query, setQuery] = useState('');

    const rowDir = { flexDirection: isRtl ? ('row-reverse' as const) : ('row' as const) };
    const align = { textAlign: isRtl ? ('right' as const) : ('left' as const) };

    const results = useMemo(() => {
        const others = members.filter((member) => !member.is_self);
        const needle = normalizeArabic(query);
        if (!needle) return others;
        return others.filter((member) => normalizeArabic(member.name).includes(needle));
    }, [members, query]);

    const goBack = useCallback(() => {
        if (router.canGoBack()) router.back();
        else router.replace('/(app)/home-map-full');
    }, []);

    const onCall = useCallback((member: MemberPayload) => void start(member.id, false, groupId), [groupId, start]);
    const onLocation = useCallback(
        (member: MemberPayload) => {
            if (!member.location) return;
            void openExternalMaps(member.location.latitude, member.location.longitude, (message) => showToast('error', message));
        },
        [showToast],
    );

    return (
        <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
            <View style={[styles.header, rowDir]}>
                <Pressable accessibilityRole="button" accessibilityLabel={t('search_back')} onPress={goBack} style={styles.backButton}>
                    <Ionicons name={isRtl ? 'chevron-forward' : 'chevron-back'} size={22} color={T.colors.ink} />
                </Pressable>
                <View style={[styles.searchPill, rowDir]}>
                    <Ionicons name="search-outline" size={20} color={T.colors.muted} />
                    <TextInput
                        value={query}
                        onChangeText={setQuery}
                        placeholder={t('search_placeholder')}
                        placeholderTextColor={T.colors.muted}
                        style={[styles.input, align]}
                        autoCapitalize="none"
                        autoCorrect={false}
                        returnKeyType="search"
                        onSubmitEditing={() => Keyboard.dismiss()}
                    />
                    {query.length > 0 ? (
                        <Pressable accessibilityRole="button" accessibilityLabel={t('search_clear')} onPress={() => setQuery('')} style={styles.clearButton}>
                            <Ionicons name="close-circle" size={20} color={T.colors.muted} />
                        </Pressable>
                    ) : null}
                </View>
                <KeyboardCloseButton compact />
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                onScrollBeginDrag={Keyboard.dismiss}
                showsVerticalScrollIndicator={false}
            >
                <Text style={[styles.title, align]}>{t('members_title')}</Text>
                {results.length > 0 ? (
                    <View style={styles.surface}>
                        {results.map((member, index) => (
                            <View key={member.id}>
                                <MemberRow
                                    member={member}
                                    showChevron
                                    onOpen={() => router.push({ pathname: '/(app)/member/[id]', params: { id: String(member.id) } })}
                                    onCall={() => onCall(member)}
                                    onLocation={() => onLocation(member)}
                                    trailing={startingId === member.id ? <ActivityIndicator size="small" color={T.colors.accent} /> : undefined}
                                />
                                {index < results.length - 1 ? <View style={styles.divider} /> : null}
                            </View>
                        ))}
                    </View>
                ) : (
                    <EmptyState icon="search-outline" title={t('search_empty_title')} message={t('search_empty_body')} />
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: T.colors.surface },
    header: { alignItems: 'center', gap: T.spacing.sm, paddingHorizontal: T.spacing.lg, paddingTop: T.spacing.sm, paddingBottom: T.spacing.md, borderBottomWidth: 1, borderBottomColor: T.colors.line },
    backButton: { width: 44, height: 44, borderRadius: T.radii.full, backgroundColor: T.colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
    searchPill: { flex: 1, height: 48, borderRadius: T.radii.full, backgroundColor: T.colors.surfaceMuted, alignItems: 'center', gap: T.spacing.sm, paddingHorizontal: T.spacing.md },
    input: { flex: 1, color: T.colors.ink, fontFamily: T.fonts.regular, fontSize: T.typography.body.fontSize, lineHeight: T.typography.body.lineHeight, paddingVertical: 0 },
    clearButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
    content: { paddingBottom: T.spacing.xxl, gap: T.spacing.xs },
    title: { color: T.colors.muted, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight, paddingHorizontal: T.spacing.lg, paddingTop: T.spacing.md, paddingBottom: T.spacing.xs },
    surface: { backgroundColor: T.colors.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: T.colors.line },
    divider: { height: 1, backgroundColor: T.colors.line, marginHorizontal: T.spacing.lg },
});
