import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GoogleMapsPin } from '@/components/GoogleMapsPin';
import { StatusWord } from '@/components/ui';
import { Tokens as T } from '@/design/tokens';
import { useLang } from '@/i18n/LangProvider';
import type { MemberPayload } from '@/shared/api/hunah';
import { formatRelative } from '@/shared/utils/format';

export function MemberRow({
    member,
    onOpen,
    onCall,
    onLocation,
    showChevron = false,
    trailing,
}: {
    member: MemberPayload;
    onOpen?: () => void;
    onCall?: () => void;
    onLocation?: () => void;
    showChevron?: boolean;
    trailing?: React.ReactNode;
}) {
    const { t, isRtl } = useLang();
    const rowDirection = { flexDirection: isRtl ? ('row-reverse' as const) : ('row' as const) };
    const align = { textAlign: isRtl ? ('right' as const) : ('left' as const) };
    const timeIso = member.status_at ?? member.location?.recorded_at ?? member.last_seen_at;
    const timeText = timeIso ? formatRelative(timeIso, t) : '';
    const canCall = Boolean(onCall) && !member.is_self;
    const canLocation = Boolean(onLocation) && Boolean(member.location);

    const main = (
        <View style={[styles.main, rowDirection]}>
            <View style={styles.copy}>
                <Text numberOfLines={1} style={[styles.name, align]}>
                    {member.name}
                </Text>
                <View style={[styles.metaRow, rowDirection]}>
                    <StatusWord status={member.status} />
                    {timeText ? (
                        <Text numberOfLines={1} style={[styles.time, align]}>
                            {timeText}
                        </Text>
                    ) : null}
                </View>
            </View>
            {showChevron ? <Ionicons name={isRtl ? 'chevron-back' : 'chevron-forward'} size={20} color={T.colors.muted} /> : null}
        </View>
    );

    return (
        <View style={[styles.row, rowDirection]}>
            {onOpen ? (
                <Pressable accessibilityRole="button" accessibilityLabel={member.name} onPress={onOpen} style={({ pressed }) => [styles.mainPress, pressed && styles.pressed]}>
                    {main}
                </Pressable>
            ) : (
                <View style={styles.mainPress}>{main}</View>
            )}
            <View style={[styles.actions, rowDirection]}>
                {canCall ? (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${t('call_button')} ${member.name}`}
                        onPress={onCall}
                        style={({ pressed }) => [styles.action, rowDirection, pressed && styles.pressed]}
                    >
                        <Ionicons name="call-outline" size={20} color={T.colors.accent} />
                        <Text style={styles.actionText}>{t('call_button')}</Text>
                    </Pressable>
                ) : null}
                {canLocation ? (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${t('open_google_maps')} ${member.name}`}
                        onPress={onLocation}
                        style={({ pressed }) => [styles.action, rowDirection, pressed && styles.pressed]}
                    >
                        <GoogleMapsPin size={20} />
                        <Text style={styles.actionText}>{t('location_button')}</Text>
                    </Pressable>
                ) : null}
                {trailing}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    row: { minHeight: 76, alignItems: 'center', paddingHorizontal: T.spacing.lg, paddingVertical: T.spacing.sm, backgroundColor: T.colors.surface },
    mainPress: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: T.spacing.sm, minHeight: 48 },
    main: { flex: 1, alignItems: 'center', gap: T.spacing.sm },
    copy: { flex: 1, gap: T.spacing.xs },
    name: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
    metaRow: { alignItems: 'center', gap: T.spacing.sm, flexWrap: 'wrap' },
    time: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    actions: { alignItems: 'center', gap: T.spacing.xs },
    action: { minHeight: 48, paddingHorizontal: T.spacing.sm, flexDirection: 'row', alignItems: 'center', gap: T.spacing.xs, borderRadius: T.radii.sm },
    actionText: { color: T.colors.accent, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    pressed: { backgroundColor: T.colors.surfaceMuted },
});
