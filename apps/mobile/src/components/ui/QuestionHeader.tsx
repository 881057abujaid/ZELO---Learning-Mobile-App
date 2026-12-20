import { StyleSheet, Text, View } from "react-native";

import {
    colors,
    spacing,
    typography,
} from "../../theme";

interface QuestionHeaderProps {
    questionNumber: number;
    totalQuestions: number;
    question: string;
    instruction?: string;
}

export function QuestionHeader({
    questionNumber,
    totalQuestions,
    question,
    instruction,
}: QuestionHeaderProps) {
    const normalizedTotal = Number.isFinite(totalQuestions)
        ? Math.max(0, Math.floor(totalQuestions))
        : 0;

    const normalizedNumber = normalizedTotal > 0
        ? Math.min(
            normalizedTotal,
            Math.max(
                1,
                Math.floor(
                    Number.isFinite(questionNumber)
                        ? questionNumber
                        : 1,
                ),
            ),
        )
        : 0;

    return (
        <View style={styles.container}>
            <Text style={styles.questionNumber}>
                {normalizedTotal > 0
                    ? `QUESTION ${String(normalizedNumber).padStart(2, "0")} OF ${String(normalizedTotal).padStart(2, "0")}`
                    : "QUESTION"}
            </Text>

            <Text
                style={styles.question}
                accessibilityRole="header"
            >
                {question}
            </Text>

            {instruction ? (
                <Text style={styles.instruction}>
                    {instruction}
                </Text>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        gap: spacing.sm,
    },

    questionNumber: {
        color: colors.primary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.xs,
        letterSpacing: 1,
    },

    question: {
        color: colors.textPrimary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.lg,
        lineHeight: typography.lineHeight.lg,
    },

    instruction: {
        color: colors.textSecondary,
        fontFamily: typography.family.body,
        fontSize: typography.size.sm,
        lineHeight: typography.lineHeight.sm,
    },
});
