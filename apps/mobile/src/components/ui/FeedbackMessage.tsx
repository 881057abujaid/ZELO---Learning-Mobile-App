import {
    StyleSheet,
    Text,
    View,
} from "react-native";

import {
    colors,
    radius,
    spacing,
    typography,
} from "../../theme";

interface FeedbackMessageProps {
    status: "correct" | "incorrect";
    message: string;
    explanation?: string;
}

export function FeedbackMessage({
    status,
    message,
    explanation,
}: FeedbackMessageProps) {
    const isCorrect = status === "correct";

    return (
        <View
            style={[
                styles.container,
                isCorrect
                    ? styles.successContainer
                    : styles.errorContainer,
            ]}
            accessibilityLiveRegion="polite"
        >
            <View style={styles.heading}>
                <Text
                    style={[
                        styles.indicator,
                        isCorrect
                            ? styles.successText
                            : styles.errorText,
                    ]}
                >
                    {isCorrect ? "✓" : "!"}
                </Text>

                <Text style={styles.title}>
                    {isCorrect ? "Correct Answer" : "Not Quite"}
                </Text>
            </View>

            <Text style={styles.message}>
                {message}
            </Text>

            {explanation ? (
                <Text style={styles.explanation}>
                    {explanation}
                </Text>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        padding: spacing.lg,
        borderRadius: radius.md,
        borderWidth: 1,
    },

    successContainer: {
        backgroundColor: colors.successBackground,
        borderColor: colors.success,
    },

    errorContainer: {
        backgroundColor: colors.errorBackground,
        borderColor: colors.error,
    },

    heading: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
        marginBottom: spacing.sm,
    },

    indicator: {
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.lg,
    },

    title: {
        color: colors.textPrimary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
    },

    successText: {
        color: colors.success,
    },

    errorText: {
        color: colors.error,
    },

    message: {
        color: colors.textPrimary,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
    },

    explanation: {
        marginTop: spacing.sm,
        color: colors.textPrimary,
        fontFamily: typography.family.body,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
    },
});
