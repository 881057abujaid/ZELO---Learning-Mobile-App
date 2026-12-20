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

import { Button } from "./Button";

interface ContinueLearningCardProps {
    worldName: string;
    lessonTitle: string;

    description?: string;
    lessonNumber?: number;
    progressLabel?: string;

    actionLabel?: string;
    onPress: () => void;

    accessibilityLabel?: string;
}

export function ContinueLearningCard({
    worldName,
    lessonTitle,
    description,
    lessonNumber,
    progressLabel,
    actionLabel = "Continue Learning",
    onPress,
    accessibilityLabel,
}: ContinueLearningCardProps) {
    return (
        <View
            style={styles.container}
            accessible
            accessibilityLabel={
                accessibilityLabel ??
                [
                    "Continue Learning",
                    worldName,
                    lessonNumber !== undefined
                        ? `Lesson ${lessonNumber}`
                        : undefined,
                    lessonTitle,
                    description,
                    progressLabel,
                ]
                    .filter(Boolean)
                    .join(". ")
            }
        >
            <View style={styles.header}>
                <Text style={styles.eyebrow}>
                    YOUR LEARNING JOURNEY
                </Text>

                <View style={styles.worldBadge}>
                    <Text style={styles.worldName}>
                        {worldName}
                    </Text>
                </View>
            </View>

            <View style={styles.content}>
                <Text style={styles.heading}>
                    Pick up where you left off
                </Text>

                {lessonNumber !== undefined && (
                    <Text style={styles.lessonNumber}>
                        LESSON {lessonNumber}
                    </Text>
                )}

                <Text style={styles.lessonTitle}>
                    {lessonTitle}
                </Text>

                {description && (
                    <Text style={styles.description}>
                        {description}
                    </Text>
                )}

                {progressLabel && (
                    <Text style={styles.progressLabel}>
                        {progressLabel}
                    </Text>
                )}
            </View>

            <Button
                title={actionLabel}
                onPress={onPress}
                variant="primary"
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        padding: spacing.lg,
        gap: spacing.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.lg,
    },

    header: {
        gap: spacing.sm,
    },

    eyebrow: {
        color: colors.textMuted,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.xs,
        letterSpacing: 1,
    },

    worldBadge: {
        alignSelf: "flex-start",
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        backgroundColor: colors.primarySoft,
        borderRadius: radius.full,
    },

    worldName: {
        color: colors.primary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.sm,
    },

    content: {
        gap: spacing.sm,
    },

    heading: {
        color: colors.textSecondary,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.sm,
    },

    lessonNumber: {
        color: colors.textMuted,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.xs,
        letterSpacing: 0.5,
    },

    lessonTitle: {
        color: colors.textPrimary,
        fontFamily: typography.family.heading,
        fontSize: typography.size.xl,
        lineHeight: typography.lineHeight.xl,
    },

    description: {
        color: colors.textSecondary,
        fontFamily: typography.family.body,
        fontSize: typography.size.sm,
        lineHeight: typography.lineHeight.sm,
    },

    progressLabel: {
        color: colors.primary,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.sm,
    },
});
