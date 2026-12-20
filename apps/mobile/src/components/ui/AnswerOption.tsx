import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import {
    colors,
    spacing,
    typography,
    radius,
    borders,
} from "../../theme";

interface AnswerOptionProps {
    label: string;
    selected: boolean;
    onPress: () => void;
    disabled?: boolean;
    selectionType?: "single" | "multiple";
}

export function AnswerOption({
    label,
    selected,
    onPress,
    disabled = false,
    selectionType = "single",
}: AnswerOptionProps) {
    const accessibilityRole =
        selectionType === "multiple" ? "checkbox" : "radio";

    return (
        <Pressable
            accessibilityRole={accessibilityRole}
            accessibilityLabel={label}
            accessibilityState={{
                checked: selected,
                disabled,
            }}
            disabled={disabled}
            onPress={onPress}
            style={({ pressed }) => [
                styles.container,
                selected && styles.selected,
                disabled && styles.disabled,
                pressed && !disabled && styles.pressed,
            ]}
        >
            <View
                style={[
                    styles.indicator,
                    selectionType === "multiple"
                        ? styles.checkbox
                        : styles.radio,
                    selected && styles.indicatorSelected,
                ]}
            >
                {selected && (
                    selectionType === "multiple" ? (
                        <Text style={styles.checkmark}>
                            ✓
                        </Text>
                    ) : (
                        <View style={styles.radioDot} />
                    )
                )}
            </View>

            <Text
                style={[
                    styles.label,
                    selected && styles.selectedLabel,
                ]}
            >
                {label}
            </Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        minHeight: 56,
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        backgroundColor: colors.surface,
        borderWidth: borders.regular,
        borderColor: colors.border,
        borderRadius: radius.md,
    },

    selected: {
        backgroundColor: colors.primarySoft,
        borderColor: colors.primary,
    },

    disabled: {
        opacity: 0.55,
    },

    pressed: {
        opacity: 0.8,
    },

    indicator: {
        width: 22,
        height: 22,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: borders.strong,
        borderColor: colors.borderStrong,
    },

    radio: {
        borderRadius: radius.full,
    },

    checkbox: {
        borderRadius: radius.xs,
    },

    indicatorSelected: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },

    radioDot: {
        width: 8,
        height: 8,
        borderRadius: radius.full,
        backgroundColor: colors.white,
    },

    checkmark: {
        color: colors.white,
        fontSize: typography.size.sm,
        fontFamily: typography.family.bodyBold,
        lineHeight: typography.lineHeight.sm,
    },

    label: {
        flex: 1,
        color: colors.textPrimary,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
    },

    selectedLabel: {
        color: colors.textPrimary,
    },
});
