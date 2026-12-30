import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Tokens as T } from '@/design/tokens';
import { useLang } from '@/i18n/LangProvider';

export function ConfirmDialog({
    visible,
    title,
    message,
    confirmLabel,
    cancelLabel,
    danger = false,
    busy = false,
    onConfirm,
    onCancel,
}: {
    visible: boolean;
    title: string;
    message?: string;
    confirmLabel: string;
    cancelLabel: string;
    danger?: boolean;
    busy?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}) {
    const { isRtl } = useLang();
    return (
        <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onCancel}>
            <View style={styles.scrim}>
                <View style={styles.card}>
                    <Text style={[styles.title, { textAlign: isRtl ? 'right' : 'left' }]}>{title}</Text>
                    {message ? <Text style={[styles.message, { textAlign: isRtl ? 'right' : 'left' }]}>{message}</Text> : null}
                    <View style={[styles.actions, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
                        <Pressable accessibilityRole="button" onPress={onCancel} disabled={busy} style={({ pressed }) => [styles.button, styles.cancel, pressed && styles.cancelPressed]}>
                            <Text style={styles.cancelText}>{cancelLabel}</Text>
                        </Pressable>
                        <Pressable
                            accessibilityRole="button"
                            onPress={onConfirm}
                            disabled={busy}
                            style={({ pressed }) => [
                                styles.button,
                                danger ? styles.danger : styles.primary,
                                pressed && (danger ? styles.dangerPressed : styles.primaryPressed),
                                busy && styles.disabled,
                            ]}
                        >
                            {busy ? <ActivityIndicator size="small" color={T.colors.white} /> : <Text style={styles.primaryText}>{confirmLabel}</Text>}
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    scrim: { flex: 1, backgroundColor: T.colors.scrim, alignItems: 'center', justifyContent: 'center', padding: T.spacing.xl },
    card: {
        width: '100%',
        maxWidth: 360,
        backgroundColor: T.colors.surface,
        borderRadius: T.radii.xl,
        padding: T.spacing.xl,
        gap: T.spacing.md,
        boxShadow: T.shadows.shadowLg,
    },
    title: { color: T.colors.ink, fontFamily: T.fonts.bold, fontSize: T.typography.heading.fontSize, lineHeight: T.typography.heading.lineHeight },
    message: { color: T.colors.inkSoft, fontFamily: T.fonts.regular, fontSize: T.typography.body.fontSize, lineHeight: T.typography.body.lineHeight },
    actions: { flexDirection: 'row', gap: T.spacing.sm, marginTop: T.spacing.sm },
    button: { flex: 1, minHeight: 48, borderRadius: T.radii.sm, alignItems: 'center', justifyContent: 'center', paddingHorizontal: T.spacing.md },
    primary: { backgroundColor: T.colors.ink },
    primaryPressed: { backgroundColor: T.colors.inkSoft },
    danger: { backgroundColor: T.colors.danger },
    dangerPressed: { backgroundColor: T.colors.dangerInk },
    cancel: { backgroundColor: T.colors.surfaceMuted },
    cancelPressed: { backgroundColor: T.colors.surfacePressed },
    primaryText: { color: T.colors.white, fontFamily: T.fonts.semibold, fontSize: 16, lineHeight: 24 },
    cancelText: { color: T.colors.ink, fontFamily: T.fonts.semibold, fontSize: 16, lineHeight: 24 },
    disabled: { opacity: 0.6 },
});
