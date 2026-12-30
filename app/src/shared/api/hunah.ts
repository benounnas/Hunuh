import { File } from 'expo-file-system';

import type { MemberStatus } from '@/design/types';
import { api, apiFetch, isApiError } from '@/shared/api/client';

export type AuthUser = {
    id: number;
    name: string;
    identifier?: string | null;
    email?: string | null;
    phone?: string | null;
    role: 'member' | 'super_admin' | string;
    is_super_admin: boolean;
    sharing_paused: boolean;
};

export type GroupType = 'family' | 'travel_agency' | 'solo' | 'custom';

export type GroupSummary = {
    id: number;
    name: string;
    type: GroupType;
    icon: string;
    is_admin: boolean;
    membership_role: 'admin' | 'member' | null;
    hidden_by_admin: boolean;
    has_pin?: boolean;
    member_count: number;
};

export type MemberLocation = {
    latitude: number;
    longitude: number;
    accuracy_m: number | null;
    battery: number | null;
    recorded_at: string | null;
};

export type MemberPayload = {
    id: number;
    name: string;
    role: string;
    is_super_admin: boolean;
    group_role: 'admin' | 'member';
    is_group_admin: boolean;
    hidden_by_admin: boolean;
    hidden_at: string | null;
    status: MemberStatus;
    status_at: string | null;
    location: MemberLocation | null;
    last_seen_at: string | null;
    is_self: boolean;
    device_name: string | null;
};

export type GroupsData = {
    groups: GroupSummary[];
    is_super_admin: boolean;
};

export type GroupEntry = {
    id: number;
    name: string;
    type: GroupType;
    icon: string;
};

export type GroupLocationsData = {
    group: GroupSummary;
    members: MemberPayload[];
    live_ttl_seconds: number;
    server_time: string;
};

export type LiveViewData = {
    session: { id: string; expires_at: string | null };
    member: MemberPayload;
    live_view_seconds: number;
};

export type AdminUserPayload = {
    id: number;
    name: string;
    identifier?: string | null;
    email?: string | null;
    phone?: string | null;
    role: string;
    is_super_admin: boolean;
    sharing_paused: boolean;
    created_by?: number | null;
    has_device?: boolean;
    groups?: { id: number; name: string | null; role: 'admin' | 'member'; hidden_by_admin: boolean }[];
    created_at?: string | null;
};

export type LoginResult = {
    requires_group_pin: boolean;
    token?: string;
    challenge_token?: string;
    user: AuthUser;
};

export type CallState = 'ringing' | 'accepted' | 'declined' | 'ended' | 'missed';

export type CallData = {
    call: {
        id: string;
        caller_id: number;
        callee_id: number;
        video: boolean;
        state: CallState;
        started_at: string | null;
        accepted_at: string | null;
        caller_name?: string | null;
        callee_name?: string | null;
    };
    url: string;
    token?: string;
};

export type VoiceNotePayload = {
    id: string;
    sender_id: number;
    recipient_id: number;
    duration_ms: number;
    listened_at: string | null;
    created_at: string | null;
};

export async function loginWithPassword(identifier: string, password: string, deviceName: string, locale: string): Promise<LoginResult> {
    const response = await api<{ data: LoginResult }>('auth/login', {
        method: 'POST',
        body: { identifier: identifier.trim(), password, device_name: deviceName, locale },
    });
    return response.data;
}

export async function verifyGroupPin(
    challengeToken: string,
    pin: string,
    deviceName: string,
    locale: string,
): Promise<{ token: string; user: AuthUser; group: GroupEntry }> {
    const response = await api<{ data: { token: string; user: AuthUser; group: GroupEntry } }>('auth/group-pin', {
        method: 'POST',
        body: { challenge_token: challengeToken, pin, device_name: deviceName, locale },
    });
    return response.data;
}

export async function fetchMe(): Promise<AuthUser> {
    const response = await api<{ data: { user: AuthUser } }>('auth/me');
    return response.data.user;
}

export async function logoutDevice(): Promise<void> {
    await api('auth/logout', { method: 'POST' }).catch(() => undefined);
}

export async function updatePushToken(payload: { token?: string | null; locale?: string; device_name?: string }): Promise<void> {
    await api('devices/push-token', { method: 'POST', body: payload });
}

export async function reportDeviceState(state: 'active' | 'permission_off' | 'service_off', reason?: string): Promise<void> {
    await api('devices/state', { method: 'POST', body: { state, reason: reason ?? null } });
}

export async function setSharingPaused(paused: boolean): Promise<{ sharing_paused: boolean; sharing_paused_at: string | null }> {
    const response = await api<{ data: { sharing_paused: boolean; sharing_paused_at: string | null } }>('me/sharing', {
        method: 'POST',
        body: { paused },
    });
    return response.data;
}

export async function postLocation(location: {
    latitude: number;
    longitude: number;
    accuracy_m?: number | null;
    battery?: number | null;
}): Promise<void> {
    await api('locations', { method: 'POST', body: location });
}

export async function fetchGroups(): Promise<GroupsData> {
    const response = await api<{ data: GroupsData }>('groups');
    return response.data;
}

export async function createGroup(payload: { name: string; type: GroupType; icon: string; pin: string }): Promise<GroupSummary> {
    const response = await api<{ data: { group: GroupSummary } }>('groups', { method: 'POST', body: payload });
    return response.data.group;
}

export async function updateGroup(
    groupId: number,
    payload: Partial<{ name: string; type: GroupType; icon: string; pin: string }>,
): Promise<GroupSummary> {
    const response = await api<{ data: { group: GroupSummary } }>(`groups/${groupId}`, { method: 'PATCH', body: payload });
    return response.data.group;
}

export async function deleteGroup(groupId: number): Promise<void> {
    await api(`groups/${groupId}`, { method: 'DELETE' });
}

export async function addGroupMember(groupId: number, userId: number, role: 'admin' | 'member' = 'member'): Promise<void> {
    await api(`groups/${groupId}/members`, { method: 'POST', body: { user_id: userId, role } });
}

export async function updateGroupMember(
    groupId: number,
    userId: number,
    payload: { role?: 'admin' | 'member'; hidden?: boolean },
): Promise<void> {
    await api(`groups/${groupId}/members/${userId}`, { method: 'PATCH', body: payload });
}

export async function removeGroupMember(groupId: number, userId: number): Promise<void> {
    await api(`groups/${groupId}/members/${userId}`, { method: 'DELETE' });
}

export async function fetchGroupLocations(groupId: number): Promise<GroupLocationsData> {
    const response = await api<{ data: GroupLocationsData }>(`groups/${groupId}/locations`);
    return response.data;
}

export async function updateProfile(payload: { name?: string; email?: string | null; phone?: string | null }): Promise<AuthUser> {
    const response = await api<{ data: { user: AuthUser } }>('me', { method: 'PATCH', body: payload });
    return response.data.user;
}

export async function fetchAdminUsers(): Promise<AdminUserPayload[]> {
    const response = await api<{ data: { users: AdminUserPayload[] } }>('admin/users');
    return response.data.users;
}

export async function createAdminUser(payload: {
    name: string;
    email?: string | null;
    phone?: string | null;
    identifier?: string;
    password: string;
    group_id?: number | null;
}): Promise<AdminUserPayload> {
    const response = await api<{ data: { user: AdminUserPayload } }>('admin/users', { method: 'POST', body: payload });
    return response.data.user;
}

export async function resetUserPassword(userId: number, password: string): Promise<void> {
    await api(`admin/users/${userId}/reset-password`, { method: 'POST', body: { password } });
}

export async function startLiveView(userId: number, groupId: number): Promise<LiveViewData> {
    const response = await api<{ data: LiveViewData }>(`users/${userId}/live-view`, { method: 'POST', body: { group_id: groupId } });
    return response.data;
}

export async function fetchLiveView(sessionId: string): Promise<LiveViewData> {
    const response = await api<{ data: LiveViewData }>(`live-view/${sessionId}`);
    return response.data;
}

export async function stopLiveView(sessionId: string): Promise<void> {
    await api(`live-view/${sessionId}`, { method: 'DELETE' }).catch(() => undefined);
}

export async function fetchVpnConfig(): Promise<{ name: string; config: string }> {
    const response = await api<{ data: { name: string; config: string } }>('vpn/config');
    return response.data;
}

export async function startCall(calleeId: number, video: boolean, groupId?: number): Promise<CallData> {
    const response = await api<{ data: CallData }>('calls', {
        method: 'POST',
        body: { callee_id: calleeId, video, ...(groupId ? { group_id: groupId } : {}) },
    });
    return response.data;
}

export async function fetchCall(callId: string): Promise<CallData> {
    const response = await api<{ data: CallData }>(`calls/${callId}`);
    return response.data;
}

export async function acceptCall(callId: string): Promise<CallData> {
    const response = await api<{ data: CallData }>(`calls/${callId}/accept`, { method: 'POST' });
    return response.data;
}

export async function declineCall(callId: string): Promise<CallData> {
    const response = await api<{ data: CallData }>(`calls/${callId}/decline`, { method: 'POST' });
    return response.data;
}

export async function endCall(callId: string): Promise<CallData> {
    const response = await api<{ data: CallData }>(`calls/${callId}/end`, { method: 'POST' });
    return response.data;
}

export async function fetchVoiceNotes(userId: number): Promise<{ notes: VoiceNotePayload[]; other_user: AuthUser }> {
    const response = await api<{ data: { notes: VoiceNotePayload[]; other_user: AuthUser } }>(`voice-notes/${userId}`);
    return response.data;
}

export async function sendVoiceNote(userId: number, fileUri: string, durationMs: number): Promise<VoiceNotePayload> {
    const form = new FormData();
    form.append('duration_ms', String(durationMs));
    // Expo fetch reads a File (or Blob) part; the legacy { uri } part is not supported.
    form.append('audio', new File(fileUri) as unknown as Blob);
    const response = await api<{ data: { note: VoiceNotePayload } }>(`voice-notes/${userId}`, {
        method: 'POST',
        body: form,
        timeoutMs: 60000,
    });
    return response.data.note;
}

export async function fetchVoiceNoteAudio(noteId: string): Promise<Response> {
    const response = await apiFetch(`voice-notes/${noteId}/audio`, { method: 'GET', timeoutMs: 60000 });
    if (!response.ok) {
        let code = `http_${response.status}`;
        try {
            const payload = (await response.json()) as Record<string, unknown>;
            const errors = payload.errors as Record<string, unknown> | undefined;
            if (errors) {
                for (const value of Object.values(errors)) {
                    if (Array.isArray(value) && typeof value[0] === 'string') code = value[0];
                }
            }
            if (typeof payload.error === 'string') code = payload.error;
        } catch {
            // ignore non-json error
        }
        throw { status: response.status, code } satisfies { status: number; code: string };
    }
    return response;
}

export function getCallErrorCode(error: unknown): string {
    return isApiError(error) ? error.code : '';
}
