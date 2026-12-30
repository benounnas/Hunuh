import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Tokens as T } from '@/design/tokens';
import { useGroups } from '@/core/groups/GroupsProvider';
import { useLang } from '@/i18n/LangProvider';
import { nameInitial } from '@/shared/utils/format';

export function GroupSwitcherModal({ visible, onClose, onAddGroup }: { visible: boolean; onClose: () => void; onAddGroup: () => void }) {
    const insets = useSafeAreaInsets();
    const { groups, groupId, selectGroup } = useGroups();
    const { t, isRtl } = useLang();
    const rowDir = { flexDirection: isRtl ? ('row-reverse' as const) : ('row' as const) };
    const align = { textAlign: isRtl ? ('right' as const) : ('left' as const) };
    const activeGroup = groups.find((group) => group.id === groupId) ?? groups[0] ?? null;
    const otherGroups = groups.filter((group) => group.id !== activeGroup?.id);

    return (
        <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
            <View style={styles.scrim}>
                <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={t('close')} />
                <View style={[styles.card, { top: insets.top + 68 }]}>
                    <View style={[styles.header, rowDir]}>
                        <Text style={[styles.headerLabel, align]}>{t('groups_title')}</Text>
                        <Pressable accessibilityRole="button" accessibilityLabel={t('close')} onPress={onClose} style={styles.closeButton}>
                            <Ionicons name="close" size={20} color={T.colors.ink} />
                        </Pressable>
                    </View>
                    <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
                        {activeGroup ? (
                            <View style={[styles.activeRow, rowDir]}>
                                <View style={[styles.activeMain, rowDir]}>
                                    <View style={styles.avatarActive}>
                                        <Text style={styles.avatarActiveText}>{nameInitial(activeGroup.name)}</Text>
                                    </View>
                                    <View style={styles.copy}>
                                        <Text numberOfLines={1} style={[styles.name, align]}>{activeGroup.name}</Text>
                                        <Text style={[styles.meta, align]}>{t('active_group_meta', { count: activeGroup.member_count })}</Text>
                                    </View>
                                </View>
                                <Ionicons name="checkmark" size={20} color={T.colors.accent} />
                            </View>
                        ) : null}
                        <View style={styles.divider} />
                        <View>
                            {otherGroups.map((group, index) => (
                                <View key={group.id}>
                                    <Pressable
                                        accessibilityRole="button"
                                        accessibilityLabel={group.name}
                                        onPress={() => {
                                            selectGroup(group.id);
                                            onClose();
                                        }}
                                        style={({ pressed }) => [styles.otherRow, rowDir, pressed && styles.pressed]}
                                    >
                                        <View style={[styles.otherMain, rowDir]}>
                                            <View style={styles.avatarMuted}>
                                                <Text style={styles.avatarMutedText}>{nameInitial(group.name)}</Text>
                                            </View>
                                            <View style={styles.copy}>
                                                <Text numberOfLines={1} style={[styles.name, align]}>{group.name}</Text>
                                                <Text style={[styles.meta, align]}>{t('members_count', { count: group.member_count })}</Text>
                                            </View>
                                        </View>
                                    </Pressable>
                                    {index < otherGroups.length - 1 ? <View style={styles.dividerInset} /> : null}
                                </View>
                            ))}
                        </View>
                        <View style={styles.divider} />
                        <Pressable accessibilityRole="button" onPress={onAddGroup} style={({ pressed }) => [styles.addRow, rowDir, pressed && styles.pressed]}>
                            <View style={styles.addIcon}>
                                <Ionicons name="add" size={22} color={T.colors.accent} />
                            </View>
                            <Text style={styles.addText}>{t('add_group')}</Text>
                        </Pressable>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    scrim: { flex: 1, backgroundColor: T.colors.scrim },
    card: {
        position: 'absolute',
        left: T.spacing.lg,
        right: T.spacing.lg,
        maxHeight: '66%',
        backgroundColor: T.colors.surface,
        borderRadius: T.radii.xl,
        borderWidth: 1,
        borderColor: T.colors.line,
        overflow: 'hidden',
        boxShadow: T.shadows.shadowLg,
    },
    header: { alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: T.spacing.lg, paddingVertical: T.spacing.md, backgroundColor: T.colors.surfaceMuted, borderBottomWidth: 1, borderBottomColor: T.colors.line },
    headerLabel: { color: T.colors.muted, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight, flex: 1 },
    closeButton: { width: 36, height: 36, borderRadius: T.radii.full, alignItems: 'center', justifyContent: 'center' },
    scroll: { flexGrow: 0 },
    activeRow: { alignItems: 'center', justifyContent: 'space-between', padding: T.spacing.lg, gap: T.spacing.md, backgroundColor: T.colors.surface },
    activeMain: { flex: 1, alignItems: 'center', gap: T.spacing.md },
    avatarActive: { width: 48, height: 48, borderRadius: T.radii.full, backgroundColor: T.colors.ink, alignItems: 'center', justifyContent: 'center' },
    avatarActiveText: { color: T.colors.white, fontFamily: T.fonts.bold, fontSize: T.typography.avatarLarge.fontSize, lineHeight: T.typography.avatarLarge.lineHeight },
    avatarMuted: { width: 44, height: 44, borderRadius: T.radii.full, backgroundColor: T.colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
    avatarMutedText: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.avatarLarge.fontSize, lineHeight: T.typography.avatarLarge.lineHeight },
    copy: { flex: 1, gap: T.spacing.xs },
    name: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
    meta: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    otherRow: { alignItems: 'center', minHeight: 68, paddingHorizontal: T.spacing.lg, paddingVertical: T.spacing.md },
    otherMain: { flex: 1, alignItems: 'center', gap: T.spacing.md },
    addRow: { alignItems: 'center', minHeight: 60, paddingHorizontal: T.spacing.lg, paddingVertical: T.spacing.md, gap: T.spacing.md },
    addIcon: { width: 44, height: 44, borderRadius: T.radii.full, borderWidth: 1, borderColor: T.colors.line, alignItems: 'center', justifyContent: 'center' },
    addText: { color: T.colors.accent, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
    divider: { height: 1, backgroundColor: T.colors.line },
    dividerInset: { height: 1, backgroundColor: T.colors.line, marginHorizontal: T.spacing.lg },
    pressed: { backgroundColor: T.colors.surfaceMuted },
});
