import {
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import {
    colors,
    radius,
    spacing,
    typography,
} from "../../theme";

interface FormFieldProps {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
    helperText?: string;
    error?: string;
    disabled?: boolean;
    required?: boolean;
}

export function FormField({
    label,
    value,
    onChangeText,
    placeholder,
    helperText,
    error,
    disabled = false,
    required = false,
}: FormFieldProps) {
    const hasError = Boolean(error);

    return (
        <View style={styles.container}>
            <Text style={styles.label}>
                {label}
                {required ? " (Required)" : ""}
            </Text>

            <TextInput
                style={[
                    styles.input,
                    hasError && styles.inputError,
                    disabled && styles.inputDisabled,
                ]}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor={colors.inputPlaceholder}
                editable={!disabled}
                accessibilityLabel={label}
                accessibilityHint={error ?? helperText}
                accessibilityState={{
                    disabled,
                }}
                aria-invalid={hasError}
            />

            {hasError ? (
                <Text
                    style={styles.error}
                    accessibilityLiveRegion="assertive"
                >
                    {error}
                </Text>
            ) : helperText ? (
                <Text style={styles.helper}>
                    {helperText}
                </Text>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
    },

    label: {
        marginBottom: spacing.sm,
        color: colors.textPrimary,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
    },

    input: {
        minHeight: 56,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        borderWidth: 1,
        borderColor: colors.borderStrong,
        borderRadius: radius.md,
        backgroundColor: colors.inputBackground,
        color: colors.textPrimary,
        fontFamily: typography.family.body,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
    },

    inputError: {
        borderColor: colors.error,
    },

    inputDisabled: {
        backgroundColor: colors.surfaceSecondary,
        opacity: 0.6,
    },

    helper: {
        marginTop: spacing.xs,
        color: colors.textSecondary,
        fontFamily: typography.family.body,
        fontSize: typography.size.sm,
        lineHeight: typography.lineHeight.sm,
    },

    error: {
        marginTop: spacing.xs,
        color: colors.error,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.sm,
        lineHeight: typography.lineHeight.sm,
    },
});