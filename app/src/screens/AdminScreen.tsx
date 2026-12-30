import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Keyboard, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { KeyboardCloseButton } from '@/components/KeyboardDismiss';
import { useToast } from '@/components/toast';
import { AppBar, Button, EmptyState, TextField } from '@/components/ui';
import { Tokens as T } from '@/design/tokens';
import { useGroups } from '@/core/groups/GroupsProvider';
import { secure } from '@/core/secure';
import { useLang } from '@/i18n/LangProvider';
import {
    addGroupMember,
    createAdminUser,
    createGroup,
    fetchAdminUsers,
    fetchGroupLocations,
    removeGroupMember,
    resetUserPassword,
    updateGroup,
    updateGroupMember,
    type AdminUserPayload,
    type GroupType,
    type MemberPayload,
} from '@/shared/api/hunah';

type Tab = 'members' | 'groups';

export function AdminScreen() {
    const { groups, isSuperAdmin, reload: reloadGroups, selectGroup } = useGroups();
    const { t, errorText, isRtl } = useLang();
    const { showToast } = useToast();
    const [tab, setTab] = useState<Tab>('members');
    const [users, setUsers] = useState<AdminUserPayload[]>([]);
    const [usersLoading, setUsersLoading] = useState(true);
    const [usersError, setUsersError] = useState<unknown>(null);

    const [memberFormOpen, setMemberFormOpen] = useState(false);
    const [memberName, setMemberName] = useState('');
    const [memberEmail, setMemberEmail] = useState('');
    const [memberPhone, setMemberPhone] = useState('');
    const [memberPassword, setMemberPassword] = useState('');
    const [memberGroupId, setMemberGroupId] = useState<number | null>(null);
    const [creatingMember, setCreatingMember] = useState(false);

    const [resetUser, setResetUser] = useState<AdminUserPayload | null>(null);
    const [newPassword, setNewPassword] = useState('');
    const [resetting, setResetting] = useState(false);

    const [groupFormOpen, setGroupFormOpen] = useState(false);
    const [groupName, setGroupName] = useState('');
    const [groupPin, setGroupPin] = useState('');
    const [groupType, setGroupType] = useState<GroupType>('family');
    const [creatingGroup, setCreatingGroup] = useState(false);

    const [managedGroupId, setManagedGroupId] = useState<number | null>(null);
    const [managedMembers, setManagedMembers] = useState<MemberPayload[]>([]);
    const [membersBusy, setMembersBusy] = useState(false);
    const [addMemberPick, setAddMemberPick] = useState(false);
    const [removeTarget, setRemoveTarget] = useState<MemberPayload | null>(null);
    const [removing, setRemoving] = useState(false);
    const [managedPin, setManagedPin] = useState<string | null>(null);
    const [pinFormOpen, setPinFormOpen] = useState(false);
    const [newPin, setNewPin] = useState('');
    const [savingPin, setSavingPin] = useState(false);

    const rowDir = { flexDirection: isRtl ? ('row-reverse' as const) : ('row' as const) };
    const align = { textAlign: isRtl ? ('right' as const) : ('left' as const) };
    const managedGroup = useMemo(() => groups.find((group) => group.id === managedGroupId) ?? null, [groups, managedGroupId]);

    const loadUsers = useCallback(async () => {
        setUsersLoading(true);
        setUsersError(null);
        try {
            const result = await fetchAdminUsers();
            setUsers(result);
        } catch (caught) {
            setUsersError(caught);
        } finally {
            setUsersLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadUsers();
    }, [loadUsers]);

    useEffect(() => {
        if (memberGroupId === null && groups.length > 0) setMemberGroupId(groups[0].id);
    }, [groups, memberGroupId]);

    useEffect(() => {
        setPinFormOpen(false);
        setNewPin('');
        if (managedGroupId === null) {
            setManagedPin(null);
            return;
        }
        let active = true;
        void secure
            .getGroupPins()
            .then((pins) => {
                if (active) setManagedPin(pins[String(managedGroupId)] ?? null);
            })
            .catch(() => undefined);
        return () => {
            active = false;
        };
    }, [managedGroupId]);

    const adminGroups = useMemo(() => groups.filter((group) => group.is_admin), [groups]);

    const createMember = useCallback(async () => {
        if (creatingMember) return;
        const cleanName = memberName.trim();
        const email = memberEmail.trim().toLowerCase();
        const phone = memberPhone.replace(/[^0-9]/g, '');
        if (!cleanName) {
            showToast('warning', t('admin_member_name_required'));
            return;
        }
        if (!email && !phone) {
            showToast('warning', t('admin_member_identifier_required'));
            return;
        }
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showToast('warning', t('admin_invalid_identifier'));
            return;
        }
        if (phone && (phone.length < 8 || phone.length > 15)) {
            showToast('warning', t('admin_invalid_identifier'));
            return;
        }
        if (memberPassword.length < 6) {
            showToast('warning', t('admin_member_password_required'));
            return;
        }
        setCreatingMember(true);
        try {
            await createAdminUser({
                name: cleanName,
                email: email || null,
                phone: phone || null,
                password: memberPassword,
                group_id: memberGroupId,
            });
            setMemberName('');
            setMemberEmail('');
            setMemberPhone('');
            setMemberPassword('');
            setMemberFormOpen(false);
            await loadUsers();
            showToast('info', t('admin_group_created'));
        } catch (caught) {
            showToast('error', errorText(caught));
        } finally {
            setCreatingMember(false);
        }
    }, [creatingMember, errorText, loadUsers, memberGroupId, memberEmail, memberName, memberPassword, memberPhone, showToast, t]);

    const submitReset = useCallback(async () => {
        if (!resetUser || resetting) return;
        if (newPassword.length < 6) {
            showToast('warning', t('admin_member_password_required'));
            return;
        }
        setResetting(true);
        try {
            await resetUserPassword(resetUser.id, newPassword);
            setResetUser(null);
            setNewPassword('');
            showToast('info', t('admin_password_done'));
        } catch (caught) {
            showToast('error', errorText(caught));
        } finally {
            setResetting(false);
        }
    }, [errorText, newPassword, resetUser, resetting, showToast, t]);

    const submitGroup = useCallback(async () => {
        if (creatingGroup) return;
        const name = groupName.trim();
        if (!name) {
            showToast('warning', t('group_name_required'));
            return;
        }
        if (!/^[0-9]{4}$/.test(groupPin)) {
            showToast('warning', t('admin_group_pin_invalid'));
            return;
        }
        setCreatingGroup(true);
        try {
            const icon = groupType === 'travel_agency' ? 'bus' : groupType === 'solo' ? 'person' : 'family';
            const created = await createGroup({ name, type: groupType, icon, pin: groupPin });
            await secure.rememberGroupPin(created.id, groupPin);
            setGroupName('');
            setGroupPin('');
            setGroupType('family');
            setGroupFormOpen(false);
            await reloadGroups();
            await loadUsers();
            showToast('info', t('admin_group_created'));
        } catch (caught) {
            showToast('error', errorText(caught));
        } finally {
            setCreatingGroup(false);
        }
    }, [creatingGroup, errorText, groupName, groupPin, groupType, loadUsers, reloadGroups, showToast, t]);

    const loadManagedMembers = useCallback(async (id: number) => {
        setMembersBusy(true);
        try {
            const data = await fetchGroupLocations(id);
            setManagedMembers(data.members);
        } catch (caught) {
            showToast('error', errorText(caught));
        } finally {
            setMembersBusy(false);
        }
    }, [errorText, showToast]);

    useEffect(() => {
        if (managedGroupId !== null) void loadManagedMembers(managedGroupId);
    }, [loadManagedMembers, managedGroupId]);

    const toggleRole = useCallback(async (member: MemberPayload) => {
        if (!managedGroupId || membersBusy) return;
        setMembersBusy(true);
        try {
            await updateGroupMember(managedGroupId, member.id, { role: member.group_role === 'admin' ? 'member' : 'admin' });
            await loadManagedMembers(managedGroupId);
            await loadUsers();
        } catch (caught) {
            showToast('error', errorText(caught));
        } finally {
            setMembersBusy(false);
        }
    }, [errorText, loadManagedMembers, loadUsers, managedGroupId, membersBusy, showToast]);

    const toggleHidden = useCallback(async (member: MemberPayload) => {
        if (!managedGroupId || membersBusy) return;
        setMembersBusy(true);
        try {
            await updateGroupMember(managedGroupId, member.id, { hidden: !member.hidden_by_admin });
            await loadManagedMembers(managedGroupId);
        } catch (caught) {
            showToast('error', errorText(caught));
        } finally {
            setMembersBusy(false);
        }
    }, [errorText, loadManagedMembers, managedGroupId, membersBusy, showToast]);

    const confirmRemove = useCallback(async () => {
        if (!removeTarget || !managedGroupId || removing) return;
        setRemoving(true);
        try {
            await removeGroupMember(managedGroupId, removeTarget.id);
            setRemoveTarget(null);
            await loadManagedMembers(managedGroupId);
            await loadUsers();
        } catch (caught) {
            showToast('error', errorText(caught));
            setRemoveTarget(null);
        } finally {
            setRemoving(false);
        }
    }, [errorText, loadManagedMembers, loadUsers, managedGroupId, removeTarget, removing, showToast]);

    const addExisting = useCallback(async (userId: number) => {
        if (!managedGroupId || membersBusy) return;
        setMembersBusy(true);
        try {
            await addGroupMember(managedGroupId, userId, 'member');
            setAddMemberPick(false);
            await loadManagedMembers(managedGroupId);
            await loadUsers();
        } catch (caught) {
            showToast('error', errorText(caught));
        } finally {
            setMembersBusy(false);
        }
    }, [errorText, loadManagedMembers, loadUsers, managedGroupId, membersBusy, showToast]);

    const candidates = useMemo(() => {
        const inGroup = new Set(managedMembers.map((member) => member.id));
        return users.filter((user) => !inGroup.has(user.id) && !user.is_super_admin);
    }, [managedMembers, users]);

    const savePin = useCallback(async () => {
        if (!managedGroupId || savingPin) return;
        if (!/^[0-9]{4}$/.test(newPin)) {
            showToast('warning', t('admin_group_pin_invalid'));
            return;
        }
        setSavingPin(true);
        try {
            await updateGroup(managedGroupId, { pin: newPin });
            await secure.rememberGroupPin(managedGroupId, newPin);
            setManagedPin(newPin);
            setNewPin('');
            setPinFormOpen(false);
            showToast('success', t('family_pin_saved'));
        } catch (caught) {
            showToast('error', errorText(caught));
        } finally {
            setSavingPin(false);
        }
    }, [errorText, managedGroupId, newPin, savingPin, showToast, t]);

    const copyManagedPin = useCallback(async () => {
        if (!managedPin) return;
        await Clipboard.setStringAsync(managedPin);
        showToast('success', t('copied'));
    }, [managedPin, showToast, t]);

    const unavailable = usersError ? errorText(usersError) : '';

    return (
        <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
            <AppBar title={t('admin_title')} onBack={() => router.back()} trailing={<KeyboardCloseButton compact />} />
            {managedGroupId !== null && managedGroup ? (
                <ScrollView contentContainerStyle={styles.content} keyboardDismissMode="on-drag" onScrollBeginDrag={Keyboard.dismiss} showsVerticalScrollIndicator={false}>
                    <Button label={t('admin_back_to_list')} icon={isRtl ? 'arrow-forward' : 'arrow-back'} tone="secondary" onPress={() => { setManagedGroupId(null); setAddMemberPick(false); }} />
                    <View style={styles.titleBlock}>
                        <Text style={[styles.heading, align]}>{t('admin_manage_group')}</Text>
                        <Text style={[styles.subheading, align]}>{managedGroup.name}</Text>
                    </View>
                    <View style={styles.card}>
                        <Text style={[styles.cardTitle, align]}>{t('family_pin_section')}</Text>
                        <View style={[styles.pinRow, rowDir]}>
                            <Text style={[styles.memberName, align]}>{managedPin ?? t('pin_hidden')}</Text>
                            {managedPin ? (
                                <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel={t('copy_button')}
                                    onPress={() => void copyManagedPin()}
                                    style={styles.smallButton}
                                >
                                    <Text style={styles.smallButtonText}>{t('copy_button')}</Text>
                                </Pressable>
                            ) : null}
                        </View>
                        {!managedPin ? <Text style={[styles.subheading, align]}>{t('family_pin_set_hint')}</Text> : null}
                        <Button
                            label={t('family_pin_change')}
                            icon="key-outline"
                            tone="secondary"
                            onPress={() => {
                                setPinFormOpen((open) => !open);
                                setNewPin('');
                            }}
                        />
                        {pinFormOpen ? (
                            <>
                                <TextField
                                    label={t('family_pin_new')}
                                    value={newPin}
                                    onChangeText={(value) => setNewPin(value.replace(/[^0-9]/g, '').slice(0, 4))}
                                    placeholder="0000"
                                    keyboardType="number-pad"
                                    inputStyle={{ textAlign: 'center', letterSpacing: 4 }}
                                    editable={!savingPin}
                                />
                                <Button
                                    label={t('family_pin_save')}
                                    onPress={() => void savePin()}
                                    busy={savingPin}
                                    disabled={savingPin || newPin.length !== 4}
                                />
                            </>
                        ) : null}
                    </View>
                    <View style={styles.surface}>
                        {managedMembers.length === 0 && !membersBusy ? <EmptyState icon="people-outline" title={t('no_group_members')} /> : null}
                        {managedMembers.map((member, index) => (
                            <View key={member.id}>
                                <View style={styles.manageRow}>
                                    <View style={[rowDir, styles.memberHead]}>
                                        <Text style={[styles.memberName, align]}>{member.name}</Text>
                                        <Text style={styles.roleText}>{member.group_role === 'admin' ? t('admin_admin') : t('admin_member')}</Text>
                                    </View>
                                    {!member.is_self ? (
                                        <View style={[styles.actionRow, rowDir]}>
                                            <Pressable onPress={() => void toggleRole(member)} style={styles.smallButton}>
                                                <Text style={styles.smallButtonText}>{member.group_role === 'admin' ? t('admin_demote') : t('admin_promote')}</Text>
                                            </Pressable>
                                            <Pressable onPress={() => void toggleHidden(member)} style={styles.smallButton}>
                                                <Text style={styles.smallButtonText}>{member.hidden_by_admin ? t('admin_unhide_member') : t('admin_hide_member')}</Text>
                                            </Pressable>
                                            <Pressable onPress={() => setRemoveTarget(member)} style={[styles.smallButton, styles.dangerButton]}>
                                                <Text style={[styles.smallButtonText, styles.dangerText]}>{t('admin_remove')}</Text>
                                            </Pressable>
                                        </View>
                                    ) : null}
                                </View>
                                {index < managedMembers.length - 1 ? <View style={styles.divider} /> : null}
                            </View>
                        ))}
                    </View>
                    {membersBusy ? <ActivityIndicator color={T.colors.accent} /> : null}
                    <Button label={t('admin_add_existing_member')} icon="person-add-outline" tone="secondary" onPress={() => setAddMemberPick((v) => !v)} />
                    {addMemberPick ? (
                        <View style={styles.surface}>
                            {candidates.length === 0 ? <EmptyState icon="person-outline" title={t('admin_no_members')} /> : null}
                            {candidates.map((candidate, index) => (
                                <View key={candidate.id}>
                                    <Pressable onPress={() => void addExisting(candidate.id)} style={[styles.pickRow, rowDir]}>
                                        <Text style={[styles.memberName, align]}>{candidate.name}</Text>
                                        <Text style={styles.subheading}>{[candidate.email, candidate.phone].filter(Boolean).join(', ') || candidate.identifier || ''}</Text>
                                        <Ionicons name="add-circle-outline" size={22} color={T.colors.accent} />
                                    </Pressable>
                                    {index < candidates.length - 1 ? <View style={styles.divider} /> : null}
                                </View>
                            ))}
                        </View>
                    ) : null}
                </ScrollView>
            ) : (
                <>
                    <View style={[styles.tabs, rowDir]}>
                        {(['members', 'groups'] as const).map((item) => {
                            const active = tab === item;
                            return (
                                <Pressable key={item} onPress={() => setTab(item)} style={[styles.tab, active && styles.tabActive]}>
                                    <Text style={[styles.tabText, active && styles.tabTextActive]}>{item === 'members' ? t('admin_members_tab') : t('admin_groups_tab')}</Text>
                                </Pressable>
                            );
                        })}
                    </View>
                    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" onScrollBeginDrag={Keyboard.dismiss}>
                        {unavailable ? <Text style={[styles.error, align]}>{unavailable}</Text> : null}

                        {tab === 'members' ? (
                            <>
                                <Button
                                    label={t('admin_add_member')}
                                    icon="person-add-outline"
                                    tone="secondary"
                                    onPress={() => setMemberFormOpen((open) => !open)}
                                />
                                {memberFormOpen ? (
                                    <View style={styles.card}>
                                        <Text style={[styles.cardTitle, align]}>{t('admin_new_member_title')}</Text>
                                        <TextField label={t('admin_member_name')} value={memberName} onChangeText={setMemberName} placeholder={t('admin_member_name_placeholder')} editable={!creatingMember} />
                                        <TextField label={t('admin_member_email')} value={memberEmail} onChangeText={setMemberEmail} placeholder={t('admin_member_email_placeholder')} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" editable={!creatingMember} />
                                        <TextField label={t('admin_member_phone')} value={memberPhone} onChangeText={setMemberPhone} placeholder={t('admin_member_phone_placeholder')} keyboardType="phone-pad" editable={!creatingMember} />
                                        <Text style={[styles.subheading, align]}>{t('admin_member_contact_hint')}</Text>
                                        <TextField label={t('admin_member_password')} value={memberPassword} onChangeText={setMemberPassword} placeholder={t('admin_member_password_placeholder')} secureTextEntry autoCapitalize="none" editable={!creatingMember} />
                                        <View style={styles.chipsWrap}>
                                            <Text style={[styles.fieldLabel, align]}>{t('admin_member_group')}</Text>
                                            <View style={[styles.chipsRow, rowDir]}>
                                                {isSuperAdmin && groups.length === 0 ? null : null}
                                                {adminGroups.map((group) => (
                                                    <Pressable key={group.id} onPress={() => setMemberGroupId(group.id)} style={[styles.chip, memberGroupId === group.id && styles.chipActive]}>
                                                        <Text style={[styles.chipText, memberGroupId === group.id && styles.chipTextActive]}>{group.name}</Text>
                                                    </Pressable>
                                                ))}
                                                {isSuperAdmin ? (
                                                    <Pressable onPress={() => setMemberGroupId(null)} style={[styles.chip, memberGroupId === null && styles.chipActive]}>
                                                        <Text style={[styles.chipText, memberGroupId === null && styles.chipTextActive]}>{t('admin_no_group')}</Text>
                                                    </Pressable>
                                                ) : null}
                                            </View>
                                        </View>
                                        <Button label={t('admin_create_member')} onPress={() => void createMember()} busy={creatingMember} disabled={creatingMember} />
                                    </View>
                                ) : null}

                                {usersLoading && users.length === 0 ? <ActivityIndicator color={T.colors.accent} /> : null}
                                {users.length === 0 && !usersLoading ? <EmptyState icon="people-outline" title={t('admin_no_members')} /> : null}
                                {users.length > 0 ? (
                                    <View style={styles.surface}>
                                        {users.map((item, index) => (
                                            <View key={item.id}>
                                                <View style={[styles.userRow, rowDir]}>
                                                    <View style={styles.userCopy}>
                                                        <Text style={[styles.memberName, align]}>{item.name}</Text>
                                                        {item.email ? <Text style={[styles.subheading, align]}>{item.email}</Text> : null}
                                                        {item.phone ? <Text style={[styles.subheading, align]}>{item.phone}</Text> : null}
                                                        {!item.email && !item.phone ? <Text style={[styles.subheading, align]}>{item.identifier ?? ''}</Text> : null}
                                                        <Text style={[styles.subheading, align]}>{item.groups && item.groups.length > 0 ? item.groups.map((group) => group.name).filter(Boolean).join(', ') : t('admin_no_group')}</Text>
                                                    </View>
                                                    <Pressable onPress={() => { setResetUser(item); setNewPassword(''); }} style={styles.smallButton}>
                                                        <Text style={styles.smallButtonText}>{t('admin_reset_password')}</Text>
                                                    </Pressable>
                                                </View>
                                                {index < users.length - 1 ? <View style={styles.divider} /> : null}
                                            </View>
                                        ))}
                                    </View>
                                ) : null}
                            </>
                        ) : (
                            <>
                                <Button label={t('admin_add_group')} icon="add-circle-outline" tone="secondary" onPress={() => setGroupFormOpen((open) => !open)} />
                                {groupFormOpen ? (
                                    <View style={styles.card}>
                                        <Text style={[styles.cardTitle, align]}>{t('admin_new_group')}</Text>
                                        <TextField label={t('admin_group_name')} value={groupName} onChangeText={setGroupName} placeholder={t('admin_group_name_placeholder')} editable={!creatingGroup} />
                                        <TextField label={t('admin_group_pin')} value={groupPin} onChangeText={(value) => setGroupPin(value.replace(/[^0-9]/g, '').slice(0, 4))} placeholder="0000" keyboardType="number-pad" editable={!creatingGroup} inputStyle={{ textAlign: 'center', letterSpacing: 4 }} />
                                        <View style={styles.chipsWrap}>
                                            <Text style={[styles.fieldLabel, align]}>{t('admin_group_type')}</Text>
                                            <View style={[styles.chipsRow, rowDir]}>
                                                {(
                                                    [
                                                        ['family', 'admin_type_family'],
                                                        ['travel_agency', 'admin_type_travel'],
                                                        ['solo', 'admin_type_solo'],
                                                        ['custom', 'admin_type_custom'],
                                                    ] as const
                                                ).map(([value, key]) => (
                                                    <Pressable key={value} onPress={() => setGroupType(value)} style={[styles.chip, groupType === value && styles.chipActive]}>
                                                        <Text style={[styles.chipText, groupType === value && styles.chipTextActive]}>{t(key)}</Text>
                                                    </Pressable>
                                                ))}
                                            </View>
                                        </View>
                                        <Button label={t('admin_create_group')} onPress={() => void submitGroup()} busy={creatingGroup} disabled={creatingGroup} />
                                    </View>
                                ) : null}
                                {groups.length === 0 ? <EmptyState icon="people-outline" title={t('admin_no_groups')} /> : null}
                                {groups.length > 0 ? (
                                    <View style={styles.surface}>
                                        {groups.map((group, index) => (
                                            <View key={group.id}>
                                                <Pressable
                                                    onPress={() => {
                                                        setManagedGroupId(group.id);
                                                        selectGroup(group.id);
                                                    }}
                                                    style={({ pressed }) => [styles.userRow, rowDir, pressed && styles.pressed]}
                                                >
                                                    <View style={styles.userCopy}>
                                                        <Text style={[styles.memberName, align]}>{group.name}</Text>
                                                        <Text style={[styles.subheading, align]}>{t('members_count', { count: group.member_count })}</Text>
                                                    </View>
                                                    <Ionicons name={isRtl ? 'chevron-back' : 'chevron-forward'} size={20} color={T.colors.muted} />
                                                </Pressable>
                                                {index < groups.length - 1 ? <View style={styles.divider} /> : null}
                                            </View>
                                        ))}
                                    </View>
                                ) : null}
                            </>
                        )}
                    </ScrollView>
                </>
            )}

            <Modal visible={resetUser !== null} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setResetUser(null)}>
                <View style={styles.modalScrim}>
                    <View style={styles.modalCard}>
                        <Text style={[styles.cardTitle, align]}>{t('admin_reset_password_title')}</Text>
                        <KeyboardCloseButton compact style={styles.modalKeyboardButton} />
                        <Text style={[styles.subheading, align]}>{resetUser?.name ?? ''}</Text>
                        <TextField label={t('admin_new_password')} value={newPassword} onChangeText={setNewPassword} placeholder={t('admin_member_password_placeholder')} secureTextEntry autoCapitalize="none" />
                        <View style={[styles.modalButtons, rowDir]}>
                            <Button label={t('cancel')} tone="secondary" onPress={() => setResetUser(null)} style={styles.flexOne} disabled={resetting} />
                            <Button label={t('admin_save_password')} onPress={() => void submitReset()} busy={resetting} disabled={resetting} style={styles.flexOne} />
                        </View>
                    </View>
                </View>
            </Modal>

            <ConfirmDialog
                visible={removeTarget !== null}
                title={t('admin_remove_confirm_title')}
                message={t('admin_remove_confirm_message', { name: removeTarget?.name ?? '' })}
                confirmLabel={t('admin_remove')}
                cancelLabel={t('cancel')}
                danger
                busy={removing}
                onConfirm={() => void confirmRemove()}
                onCancel={() => setRemoveTarget(null)}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: T.colors.surface },
    tabs: { borderBottomWidth: 1, borderBottomColor: T.colors.line, backgroundColor: T.colors.surface },
    tab: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
    tabActive: { borderBottomColor: T.colors.accent },
    tabText: { color: T.colors.muted, fontFamily: T.fonts.medium, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    tabTextActive: { color: T.colors.ink, fontFamily: T.fonts.bold },
    content: { padding: T.spacing.lg, gap: T.spacing.md, paddingBottom: T.spacing.xxxl },
    titleBlock: { gap: T.spacing.xs },
    heading: { color: T.colors.ink, fontFamily: T.fonts.bold, fontSize: T.typography.heading.fontSize, lineHeight: T.typography.heading.lineHeight },
    subheading: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    error: { color: T.colors.dangerInk, fontFamily: T.fonts.medium, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    card: { backgroundColor: T.colors.surface, borderWidth: 1, borderColor: T.colors.line, borderRadius: T.radii.xl, padding: T.spacing.lg, gap: T.spacing.md },
    cardTitle: { color: T.colors.ink, fontFamily: T.fonts.bold, fontSize: T.typography.appbarTitle.fontSize, lineHeight: T.typography.appbarTitle.lineHeight },
    fieldLabel: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    chipsWrap: { gap: T.spacing.sm },
    chipsRow: { flexWrap: 'wrap', gap: T.spacing.sm },
    chip: { minHeight: 40, justifyContent: 'center', paddingHorizontal: T.spacing.md, borderRadius: T.radii.full, backgroundColor: T.colors.surfaceMuted },
    chipActive: { backgroundColor: T.colors.ink },
    chipText: { color: T.colors.ink, fontFamily: T.fonts.medium, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    chipTextActive: { color: T.colors.white },
    surface: { backgroundColor: T.colors.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: T.colors.line },
    userRow: { alignItems: 'center', gap: T.spacing.md, paddingHorizontal: T.spacing.lg, paddingVertical: T.spacing.md, minHeight: 68 },
    userCopy: { flex: 1, gap: T.spacing.px },
    memberName: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
    smallButton: { minHeight: 40, justifyContent: 'center', paddingHorizontal: T.spacing.sm, borderRadius: T.radii.sm, backgroundColor: T.colors.surfaceMuted },
    smallButtonText: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.labelMedium.fontSize, lineHeight: T.typography.labelMedium.lineHeight },
    dangerButton: { backgroundColor: T.colors.dangerSoft },
    dangerText: { color: T.colors.dangerInk },
    divider: { height: 1, backgroundColor: T.colors.line, marginHorizontal: T.spacing.lg },
    pressed: { backgroundColor: T.colors.surfaceMuted },
    rowDir: { flexDirection: 'row', alignItems: 'center', gap: T.spacing.sm },
    manageRow: { padding: T.spacing.lg, gap: T.spacing.sm },
    memberHead: { justifyContent: 'space-between' },
    roleText: { color: T.colors.accentInk, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    actionRow: { flexWrap: 'wrap', gap: T.spacing.xs },
    pickRow: { alignItems: 'center', gap: T.spacing.md, minHeight: 60, paddingHorizontal: T.spacing.lg },
    modalScrim: { flex: 1, backgroundColor: T.colors.scrim, alignItems: 'center', justifyContent: 'center', padding: T.spacing.xl },
    modalCard: { width: '100%', maxWidth: 380, backgroundColor: T.colors.surface, borderRadius: T.radii.xl, padding: T.spacing.xl, gap: T.spacing.md },
    modalButtons: { gap: T.spacing.sm, marginTop: T.spacing.sm },
    flexOne: { flex: 1 },
    modalKeyboardButton: { alignSelf: 'flex-end' },
    pinRow: { alignItems: 'center', justifyContent: 'space-between', gap: T.spacing.sm },
});
