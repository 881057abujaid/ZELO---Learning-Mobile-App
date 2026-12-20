import {
    Pressable,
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

export type LessonStatus =
    | "available"
    | "in-progress"
    | "completed"
    | "locked";

interface LessonCardProps {
    lessonNumber: number;
    title: string;
    description?: string;
    status: LessonStatus;

    estimatedDuration?: string;
    progressLabel?: string;
    prerequisiteMessage?: string;

    onPress: () => void;
    accessibilityLabel?: string;
}

const statusLabels: Record<LessonStatus, string> = {
    available: "Available",
    "in-progress": "In Progress",
    completed: "Completed",
    locked: "Locked",
};

const actionLabels: Record<LessonStatus, string> = {
    available: "Start",
    "in-progress": "Continue",
    completed: "Review",
    locked: "View requirements",
};

export function LessonCard({
    lessonNumber,
    title,
    description,
    status,
    estimatedDuration,
    progressLabel,
    prerequisiteMessage,
    onPress,
    accessibilityLabel,
}: LessonCardProps) {
    const isLocked = status === "locked";
    const isCompleted = status === "completed";

    const actionLabel = actionLabels[status];

    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={
                accessibilityLabel ??
                [
                    `Lesson ${lessonNumber}`,
                    title,
                    description,
                    statusLabels[status],
                    estimatedDuration,
                    progressLabel,
                    isLocked ? prerequisiteMessage : undefined,
                    actionLabel,
                ]
                    .filter(Boolean)
                    .join(". ")
            }
            accessibilityHint={
                isLocked
                    ? prerequisiteMessage ??
                    "View the prerequisite required to unlock this lesson."
                    : `Open ${title}.`
            }
            style={({ pressed }) => [
                styles.container,
                isLocked && styles.lockedContainer,
                pressed && styles.pressed,
            ]}
        >
            <View style={styles.content}>
                <View
                    style={[
                        styles.numberContainer,
                        isCompleted && styles.completedNumberContainer,
                        isLocked && styles.lockedNumberContainer,
                    ]}
                >
                    <Text
                        style={[
                            styles.number,
                            isCompleted && styles.completedNumber,
                            isLocked && styles.lockedNumber,
                        ]}
                    >
                        {lessonNumber}
                    </Text>
                </View>

                <View style={styles.details}>
                    <Text style={styles.title}>
                        {title}
                    </Text>

                    {description && (
                        <Text style={styles.description}>
                            {description}
                        </Text>
                    )}

                    {estimatedDuration && (
                        <Text style={styles.duration}>
                            {estimatedDuration}
                        </Text>
                    )}

                    {progressLabel && status === "in-progress" && (
                        <Text style={styles.progressLabel}>
                            {progressLabel}
                        </Text>
                    )}

                    {isLocked && prerequisiteMessage && (
                        <Text style={styles.prerequisite}>
                            {prerequisiteMessage}
                        </Text>
                    )}
                </View>
            </View>

            <View style={styles.footer}>
                <View
                    style={[
                        styles.statusBadge,
                        isCompleted && styles.completedBadge,
                        isLocked && styles.lockedBadge,
                    ]}
                >
                    <Text
                        style={[
                            styles.statusText,
                            isCompleted && styles.completedText,
                            isLocked && styles.lockedText,
                        ]}
                    >
                        {statusLabels[status]}
                    </Text>
                </View>

                <Text
                    style={[
                        styles.actionText,
                        isLocked && styles.lockedActionText,
                    ]}
                >
                    {actionLabel} →
                </Text>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        padding: spacing.md,
        gap: spacing.md,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.lg,
    },

    lockedContainer: {
        backgroundColor: colors.surfaceSecondary,
    },

    pressed: {
        opacity: 0.75,
    },

    content: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: spacing.md,
    },

    numberContainer: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.primarySoft,
        borderRadius: radius.md,
    },

    completedNumberContainer: {
        backgroundColor: colors.successBackground,
    },

    lockedNumberContainer: {
        backgroundColor: colors.border,
    },

    number: {
        color: colors.primary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.md,
    },

    completedNumber: {
        color: colors.textPrimary,
    },

    lockedNumber: {
        color: colors.textSecondary,
    },

    details: {
        flex: 1,
        gap: spacing.xs,
    },

    title: {
        color: colors.textPrimary,
        fontFamily: typography.family.heading,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
    },

    description: {
        color: colors.textSecondary,
        fontFamily: typography.family.body,
        fontSize: typography.size.sm,
        lineHeight: typography.lineHeight.sm,
    },

    duration: {
        color: colors.textMuted,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.xs,
    },

    progressLabel: {
        color: colors.primary,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.sm,
    },

    prerequisite: {
        color: colors.textSecondary,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.sm,
        lineHeight: typography.lineHeight.md,
    },

    footer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: spacing.sm,
    },

    statusBadge: {
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        backgroundColor: colors.primarySoft,
        borderRadius: radius.full,
    },

    completedBadge: {
        backgroundColor: colors.successBackground,
    },

    lockedBadge: {
        backgroundColor: colors.border,
    },

    statusText: {
        color: colors.primary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.xs,
    },

    completedText: {
        color: colors.textPrimary,
    },

    lockedText: {
        color: colors.textSecondary,
    },

    actionText: {
        color: colors.primary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.sm,
    },

    lockedActionText: {
        color: colors.textSecondary,
    },
});
