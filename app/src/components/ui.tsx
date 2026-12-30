import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
    type StyleProp,
    type TextInputProps,
    type TextStyle,
    type ViewStyle,
} from 'react-native';

import { Tokens as T } from '@/design/tokens';
import type { MemberStatus } from '@/design/types';
import { useLang } from '@/i18n/LangProvider';
import { statusKey } from '@/shared/utils/format';

export type IconName = keyof typeof Ionicons.glyphMap;

export function Screen({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
    return <View style={[styles.screen, style]}>{children}</View>;
}

export function AppBar({
    title,
    onBack,
    trailing,
    center = false,
}: {
    title: string;
    onBack?: () => void;
    trailing?: ReactNode;
    center?: boolean;
}) {
    const { isRtl } = useLang();
    return (
        <View style={[styles.appBar, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
            {onBack ? (
                <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={onBack} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
                    <Ionicons name={isRtl ? 'chevron-forward' : 'chevron-back'} size={24} color={T.colors.ink} />
                </Pressable>
            ) : null}
            <Text numberOfLines={1} style={[styles.appBarTitle, center ? styles.centerText : null, { textAlign: isRtl ? 'right' : 'left' }]}>
                {title}
            </Text>
            {trailing ? <View style={styles.appBarTrailing}>{trailing}</View> : null}
        </View>
    );
}

export function IconButton({
    icon,
    onPress,
    accessibilityLabel,
    variant = 'surface',
    size = 48,
    color = T.colors.ink,
    disabled = false,
    busy = false,
    style,
}: {
    icon: IconName;
    onPress: () => void;
    accessibilityLabel: string;
    variant?: 'surface' | 'ghost' | 'dark';
    size?: number;
    color?: string;
    disabled?: boolean;
    busy?: boolean;
    style?: StyleProp<ViewStyle>;
}) {
    const inactive = disabled || busy;
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            accessibilityState={{ disabled: inactive, busy }}
            disabled={inactive}
            onPress={onPress}
            style={({ pressed }) => [
                styles.iconButton,
                {
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    backgroundColor:
                        variant === 'surface' ? T.colors.surface : variant === 'dark' ? T.colors.onPrimaryMuted : 'transparent',
                    borderWidth: variant === 'surface' ? 1 : 0,
                },
                variant === 'surface' && styles.floating,
                pressed && !inactive && styles.pressedBg,
                inactive && styles.disabled,
                style,
            ]}
        >
            {busy ? <ActivityIndicator size="small" color={color} /> : <Ionicons name={icon} size={Math.round(size * 0.5)} color={color} />}
        </Pressable>
    );
}

export function Button({
    label,
    onPress,
    icon,
    tone = 'primary',
    disabled = false,
    busy = false,
    style,
    small = false,
}: {
    label: string;
    onPress: () => void;
    icon?: IconName;
    tone?: 'primary' | 'secondary' | 'soft' | 'danger' | 'dangerSoft';
    disabled?: boolean;
    busy?: boolean;
    style?: StyleProp<ViewStyle>;
    small?: boolean;
}) {
    const { isRtl } = useLang();
    const inactive = disabled || busy;
    const palette = {
        primary: { bg: T.colors.ink, pressed: T.colors.inkSoft, text: T.colors.white },
        secondary: { bg: T.colors.surfaceMuted, pressed: T.colors.surfacePressed, text: T.colors.ink },
        soft: { bg: T.colors.accentSoft, pressed: T.colors.accentSoft, text: T.colors.accentInk },
        danger: { bg: T.colors.danger, pressed: T.colors.dangerInk, text: T.colors.white },
        dangerSoft: { bg: T.colors.dangerSoft, pressed: T.colors.dangerSoft, text: T.colors.dangerInk },
    }[tone];
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ disabled: inactive, busy }}
            disabled={inactive}
            onPress={onPress}
            style={({ pressed }) => [
                styles.button,
                small && styles.buttonSmall,
                { backgroundColor: palette.bg, flexDirection: isRtl ? 'row-reverse' : 'row' },
                pressed && !inactive && { backgroundColor: palette.pressed },
                inactive && styles.disabled,
                style,
            ]}
        >
            {busy ? (
                <ActivityIndicator size="small" color={palette.text} />
            ) : icon ? (
                <Ionicons name={icon} size={20} color={palette.text} />
            ) : null}
            <Text style={[styles.buttonText, small && styles.buttonTextSmall, { color: palette.text }]}>{label}</Text>
        </Pressable>
    );
}

export function TextField({
    label,
    style,
    inputStyle,
    ...props
}: TextInputProps & { label?: string; style?: StyleProp<ViewStyle>; inputStyle?: StyleProp<TextStyle> }) {
    const { isRtl } = useLang();
    const [focused, setFocused] = useState(false);
    return (
        <View style={[styles.fieldWrap, style]}>
            {label ? <Text style={[styles.fieldLabel, { textAlign: isRtl ? 'right' : 'left' }]}>{label}</Text> : null}
            <TextInput
                {...props}
                onFocus={(event) => {
                    setFocused(true);
                    props.onFocus?.(event);
                }}
                onBlur={(event) => {
                    setFocused(false);
                    props.onBlur?.(event);
                }}
                placeholderTextColor={T.colors.muted}
                style={[
                    styles.input,
                    { borderColor: focused ? T.colors.accent : T.colors.lineStrong, textAlign: isRtl ? 'right' : 'left' },
                    inputStyle,
                ]}
            />
        </View>
    );
}

export function Toggle({
    value,
    onValueChange,
    disabled = false,
    accessibilityLabel,
}: {
    value: boolean;
    onValueChange: (next: boolean) => void;
    disabled?: boolean;
    accessibilityLabel?: string;
}) {
    const { isRtl } = useLang();
    return (
        <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: value, disabled }}
            accessibilityLabel={accessibilityLabel}
            disabled={disabled}
            onPress={() => onValueChange(!value)}
            style={[styles.toggleTrack, { backgroundColor: value ? T.colors.success : T.colors.surfacePressed, flexDirection: isRtl ? 'row-reverse' : 'row' }, disabled && styles.disabled]}
        >
            <View style={[styles.toggleThumb, value ? (isRtl ? { marginEnd: 24 } : { marginStart: 24 }) : null]} />
        </Pressable>
    );
}

const STATUS_COLOR: Record<MemberStatus, string> = {
    live: T.colors.success,
    paused: T.colors.warning,
    hidden: T.colors.hidden,
    permission_off: T.colors.danger,
    service_off: T.colors.danger,
    offline: T.colors.muted,
};

const STATUS_ICON: Record<MemberStatus, IconName> = {
    live: 'radio-button-on',
    paused: 'pause-circle',
    hidden: 'eye-off',
    permission_off: 'location-outline',
    service_off: 'alert-circle',
    offline: 'cloud-offline-outline',
};

export function StatusWord({ status, label }: { status: MemberStatus; label?: string }) {
    const { t, isRtl } = useLang();
    const color = STATUS_COLOR[status] ?? T.colors.muted;
    return (
        <View style={[styles.statusWord, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
            <Ionicons name={STATUS_ICON[status] ?? 'cloud-offline-outline'} size={16} color={color} />
            <Text style={[styles.statusText, { color }]}>{label ?? t(statusKey(status))}</Text>
        </View>
    );
}

export function ListSurface({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
    return <View style={[styles.listSurface, style]}>{children}</View>;
}

export function RowDivider() {
    return <View style={styles.divider} />;
}

export function AlertCard({
    tone,
    icon,
    title,
    message,
    actionLabel,
    onAction,
    actionBusy,
}: {
    tone: 'warning' | 'danger' | 'info' | 'success';
    icon: IconName;
    title: string;
    message?: string;
    actionLabel?: string;
    onAction?: () => void;
    actionBusy?: boolean;
}) {
    const { isRtl } = useLang();
    const palette = {
        warning: { fg: T.colors.warningInk, bg: T.colors.warningSoft },
        danger: { fg: T.colors.dangerInk, bg: T.colors.dangerSoft },
        info: { fg: T.colors.accentInk, bg: T.colors.accentSoft },
        success: { fg: T.colors.successInk, bg: T.colors.successSoft },
    }[tone];
    return (
        <View style={[styles.alert, { backgroundColor: palette.bg }]}>
            <View style={[styles.alertHead, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
                <Ionicons name={icon} size={22} color={palette.fg} />
                <View style={styles.alertCopy}>
                    <Text style={[styles.alertTitle, { textAlign: isRtl ? 'right' : 'left' }]}>{title}</Text>
                    {message ? <Text style={[styles.alertBody, { textAlign: isRtl ? 'right' : 'left' }]}>{message}</Text> : null}
                </View>
            </View>
            {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} busy={actionBusy} tone="primary" style={styles.alertAction} /> : null}
        </View>
    );
}

export function LoadingView({ label }: { label?: string }) {
    return (
        <View style={styles.loading}>
            <ActivityIndicator size="large" color={T.colors.accent} />
            {label ? <Text style={styles.loadingText}>{label}</Text> : null}
        </View>
    );
}

export function EmptyState({ icon = 'people-outline', title, message, action }: { icon?: IconName; title: string; message?: string; action?: ReactNode }) {
    return (
        <View style={styles.empty}>
            <Ionicons name={icon} size={36} color={T.colors.muted} />
            <Text style={styles.emptyTitle}>{title}</Text>
            {message ? <Text style={styles.emptyMessage}>{message}</Text> : null}
            {action ? <View style={styles.emptyAction}>{action}</View> : null}
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: T.colors.surfaceMuted },
    pressed: { opacity: 0.7 },
    pressedBg: { backgroundColor: T.colors.surfaceMuted },
    disabled: { opacity: 0.5 },
    centerText: { textAlign: 'center' },
    appBar: {
        width: '100%',
        minHeight: 60,
        alignItems: 'center',
        gap: T.spacing.xs,
        paddingHorizontal: T.spacing.xs,
        borderBottomWidth: 1,
        borderBottomColor: T.colors.line,
        backgroundColor: T.colors.surface,
    },
    backButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: T.radii.full },
    appBarTitle: { flex: 1, color: T.colors.ink, fontFamily: T.fonts.bold, fontSize: T.typography.appbarTitle.fontSize, lineHeight: T.typography.appbarTitle.lineHeight },
    appBarTrailing: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: T.spacing.sm },
    iconButton: { alignItems: 'center', justifyContent: 'center', borderColor: T.colors.line },
    floating: { boxShadow: T.shadows.shadowMd },
    button: {
        minHeight: 56,
        borderRadius: T.radii.sm,
        alignItems: 'center',
        justifyContent: 'center',
        gap: T.spacing.sm,
        paddingHorizontal: T.spacing.lg,
        paddingVertical: T.spacing.md,
    },
    buttonSmall: { minHeight: 48, borderRadius: T.radii.sm, paddingHorizontal: T.spacing.sm, paddingVertical: T.spacing.sm },
    buttonText: { fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight, fontFamily: T.fonts.semibold },
    buttonTextSmall: { fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight, fontFamily: T.fonts.semibold },
    fieldWrap: { gap: T.spacing.sm },
    fieldLabel: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    input: {
        minHeight: 52,
        borderRadius: T.radii.sm,
        borderWidth: 1,
        backgroundColor: T.colors.surface,
        paddingHorizontal: T.spacing.lg,
        paddingVertical: T.spacing.sm,
        color: T.colors.ink,
        fontFamily: T.fonts.regular,
        fontSize: T.typography.body.fontSize,
        lineHeight: T.typography.body.lineHeight,
    },
    toggleTrack: { width: 56, height: 32, borderRadius: T.radii.full, padding: 4, alignItems: 'center' },
    toggleThumb: { width: 24, height: 24, borderRadius: T.radii.full, backgroundColor: T.colors.white, boxShadow: T.shadows.shadowSm },
    statusWord: { alignItems: 'center', gap: T.spacing.xs },
    statusText: { fontFamily: T.fonts.semibold, fontSize: T.typography.label.fontSize, lineHeight: T.typography.label.lineHeight },
    listSurface: { backgroundColor: T.colors.surface, borderTopWidth: 1, borderBottomWidth: 1, borderColor: T.colors.line },
    divider: { height: 1, backgroundColor: T.colors.line, marginHorizontal: T.spacing.lg },
    alert: { borderRadius: T.radii.xl, padding: T.spacing.lg, gap: T.spacing.md },
    alertHead: { alignItems: 'flex-start', gap: T.spacing.md },
    alertCopy: { flex: 1, gap: T.spacing.xs },
    alertTitle: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: T.typography.bodyStrong.fontSize, lineHeight: T.typography.bodyStrong.lineHeight },
    alertBody: { color: T.colors.inkSoft, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    alertAction: { minHeight: 48 },
    loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: T.spacing.md, backgroundColor: T.colors.surface },
    loadingText: { color: T.colors.muted, fontFamily: T.fonts.medium, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
    empty: { alignItems: 'center', justifyContent: 'center', paddingVertical: T.spacing.xxxl, paddingHorizontal: T.spacing.xl, gap: T.spacing.md },
    emptyTitle: { color: T.colors.ink, fontFamily: T.fonts.bold, fontSize: T.typography.heading.fontSize, lineHeight: T.typography.heading.lineHeight, textAlign: 'center' },
    emptyMessage: { color: T.colors.muted, fontFamily: T.fonts.regular, fontSize: T.typography.body.fontSize, lineHeight: T.typography.body.lineHeight, textAlign: 'center' },
    emptyAction: { alignSelf: 'stretch', marginTop: T.spacing.sm },
});

export type { ComponentProps };
