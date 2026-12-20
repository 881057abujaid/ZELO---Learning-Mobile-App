import { useState } from "react";

import {
    Pressable,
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

interface PasswordFieldProps {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
    helperText?: string;
    error?: string;
    disabled?: boolean;
    required?: boolean;
    isNewPassword?: boolean;
}

export function PasswordField({
    label,
    value,
    onChangeText,
    placeholder,
    helperText,
    error,
    disabled = false,
    required = false,
    isNewPassword = false,
}: PasswordFieldProps) {
    const [isVisible, setIsVisible] = useState(false);

    const hasError = Boolean(error);

    return (
        <View style={styles.container}>
            <Text style={styles.label}>
                {label}
                {required ? " (Required)" : ""}
            </Text>

            <View
                style={[
                    styles.inputContainer,
                    hasError && styles.inputError,
                    disabled && styles.inputDisabled,
                ]}
            >
                <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={colors.inputPlaceholder}
                    secureTextEntry={!isVisible}
                    editable={!disabled}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete={
                        isNewPassword
                            ? "new-password"
                            : "current-password"
                    }
                    textContentType={
                        isNewPassword
                            ? "newPassword"
                            : "password"
                    }
                    accessibilityLabel={label}
                    accessibilityHint={error ?? helperText}
                    accessibilityState={{
                        disabled,
                    }}
                    aria-invalid={hasError}
                />

                <Pressable
                    style={styles.toggleButton}
                    onPress={() => setIsVisible((previous) => !previous)}
                    disabled={disabled}
                    accessibilityRole="button"
                    accessibilityLabel={
                        isVisible ? "Hide password" : "Show password"
                    }
                    accessibilityState={{
                        disabled,
                    }}
                >
                    <Text style={styles.toggleLabel}>
                        {isVisible ? "Hide" : "Show"}
                    </Text>
                </Pressable>
            </View>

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

    inputContainer: {
        minHeight: 56,
        flexDirection: "row",
        alignItems: "center",
        paddingLeft: spacing.lg,
        paddingRight: spacing.sm,
        borderWidth: 1,
        borderColor: colors.borderStrong,
        borderRadius: radius.md,
        backgroundColor: colors.inputBackground,
    },

    input: {
        flex: 1,
        minWidth: 0,
        paddingVertical: spacing.md,
        color: colors.textPrimary,
        fontFamily: typography.family.body,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
    },

    toggleButton: {
        minWidth: 44,
        minHeight: 44,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: spacing.xs,
    },

    toggleLabel: {
        color: colors.primary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.sm,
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
