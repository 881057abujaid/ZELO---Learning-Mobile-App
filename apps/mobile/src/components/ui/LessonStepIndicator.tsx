import { StyleSheet, Text, View } from "react-native";

import { ProgressBar } from "./ProgressBar";

import {
    colors,
    spacing,
    typography,
} from "../../theme";

interface LessonStepIndicatorProps {
    currentStep: number;
    totalSteps: number;
}

export function LessonStepIndicator({
    currentStep,
    totalSteps,
}: LessonStepIndicatorProps) {
    const isValidTotal = Number.isFinite(totalSteps) && totalSteps > 0;

    const normalizedTotal = isValidTotal
        ? Math.floor(totalSteps)
        : 0;

    const normalizedCurrent = normalizedTotal > 0
        ? Math.min(
            normalizedTotal,
            Math.max(
                1,
                Math.floor(
                    Number.isFinite(currentStep) ? currentStep : 1,
                ),
            ),
        )
        : 0;

    const progress = normalizedTotal > 0
        ? (normalizedCurrent / normalizedTotal) * 100
        : 0;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.label}>
                    Lesson Progress
                </Text>

                <Text style={styles.stepText}>
                    {normalizedTotal > 0
                        ? `Step ${normalizedCurrent} of ${normalizedTotal}`
                        : "No steps available"}
                </Text>
            </View>

            {normalizedTotal > 0 && (
                <ProgressBar progress={progress} />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        gap: spacing.sm,
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: spacing.xs,
    },

    label: {
        color: colors.textSecondary,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.sm,
    },

    stepText: {
        color: colors.textPrimary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.sm,
    },
});
