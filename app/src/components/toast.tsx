import { Ionicons } from '@expo/vector-icons';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Tokens as T } from '@/design/tokens';
import { useLang } from '@/i18n/LangProvider';

type ToastTone = 'info' | 'success' | 'warning' | 'error';

type ToastState = { tone: ToastTone; message: string; detail?: string } | null;

type ToastContextValue = {
    showToast: (tone: ToastTone, message: string, detail?: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: PropsWithChildren) {
    const insets = useSafeAreaInsets();
    const { isRtl } = useLang();
    const [toast, setToast] = useState<ToastState>(null);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const showToast = useCallback((tone: ToastTone, message: string, detail?: string) => {
        if (timerRef.current) clearTimeout(timerRef.current);
        setToast({ tone, message, detail });
        timerRef.current = setTimeout(() => setToast(null), 3400);
    }, []);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    const value = useMemo(() => ({ showToast }), [showToast]);

    const iconName = toast?.tone === 'error' ? 'alert-circle' : toast?.tone === 'warning' ? 'warning-outline' : 'information-circle-outline';
    const iconColor =
        toast?.tone === 'error' ? T.colors.dangerSoft : toast?.tone === 'warning' ? T.colors.warningFill : T.colors.white;

    return (
        <ToastContext.Provider value={value}>
            <View style={styles.root}>
                {children}
                {toast ? (
                    <View pointerEvents="none" style={[styles.toastWrap, { bottom: insets.bottom + 84 }]}>
                        <View style={[styles.toast, { flexDirection: isRtl ? 'row-reverse' : 'row' }]}>
                            <Ionicons name={iconName} size={22} color={iconColor} />
                            <View style={styles.toastText}>
                                <Text style={[styles.message, { textAlign: isRtl ? 'right' : 'left' }]}>{toast.message}</Text>
                                {toast.detail ? <Text style={[styles.detail, { textAlign: isRtl ? 'right' : 'left' }]}>{toast.detail}</Text> : null}
                            </View>
                        </View>
                    </View>
                ) : null}
            </View>
        </ToastContext.Provider>
    );
}

export function useToast(): ToastContextValue {
    const value = useContext(ToastContext);
    if (!value) throw new Error('ToastProvider missing');
    return value;
}

const styles = StyleSheet.create({
    root: { flex: 1 },
    toastWrap: { position: 'absolute', left: T.spacing.lg, right: T.spacing.lg, alignItems: 'center' },
    toast: {
        width: '100%',
        maxWidth: 560,
        backgroundColor: T.colors.black,
        borderRadius: T.radii.sm,
        paddingHorizontal: T.spacing.lg,
        paddingVertical: T.spacing.md,
        alignItems: 'flex-start',
        gap: T.spacing.md,
        boxShadow: T.shadows.shadowLg,
    },
    toastText: { flex: 1, gap: T.spacing.px },
    message: { color: T.colors.white, fontFamily: T.fonts.semibold, fontSize: T.typography.body.fontSize, lineHeight: T.typography.body.lineHeight },
    detail: { color: T.colors.onPrimarySoft, fontFamily: T.fonts.regular, fontSize: T.typography.bodySmall.fontSize, lineHeight: T.typography.bodySmall.lineHeight },
});
