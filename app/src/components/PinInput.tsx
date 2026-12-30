import { useRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Tokens as T } from '@/design/tokens';

export function PinInput({
    value,
    onChange,
    length = 4,
    error = false,
    autoFocus = true,
    disabled = false,
}: {
    value: string;
    onChange: (next: string) => void;
    length?: number;
    error?: boolean;
    autoFocus?: boolean;
    disabled?: boolean;
}) {
    const inputRef = useRef<TextInput>(null);
    const digits = value.split('');

    return (
        <Pressable
            accessibilityRole="none"
            onPress={() => inputRef.current?.focus()}
            style={styles.row}
        >
            {Array.from({ length }).map((_, index) => {
                const digit = digits[index] ?? '';
                const active = index === Math.min(value.length, length - 1);
                return (
                    <View
                        key={index}
                        style={[
                            styles.box,
                            digit || active ? styles.boxActive : styles.boxIdle,
                            error && styles.boxError,
                        ]}
                    >
                        <Text style={styles.digit}>{digit}</Text>
                    </View>
                );
            })}
            <TextInput
                ref={inputRef}
                accessibilityLabel="PIN"
                value={value}
                onChangeText={(text) => onChange(text.replace(/[^0-9]/g, '').slice(0, length))}
                keyboardType="number-pad"
                inputMode="numeric"
                maxLength={length}
                autoFocus={autoFocus}
                editable={!disabled}
                caretHidden
                style={styles.hiddenInput}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: T.spacing.sm, position: 'relative' },
    box: {
        width: 48,
        height: 56,
        borderRadius: T.radii.sm,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: T.colors.surface,
    },
    boxActive: { borderColor: T.colors.ink },
    boxIdle: { borderColor: T.colors.lineStrong },
    boxError: { borderColor: T.colors.danger },
    digit: { color: T.colors.ink, fontFamily: T.fonts.bold, fontSize: T.typography.pinDigit.fontSize, lineHeight: T.typography.pinDigit.lineHeight, textAlign: 'center', includeFontPadding: false },
    hiddenInput: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, opacity: 0.01, color: 'transparent' },
});
