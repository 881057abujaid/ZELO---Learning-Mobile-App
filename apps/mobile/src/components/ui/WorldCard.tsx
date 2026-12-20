import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import type { ReactNode } from "react";

import {
    colors,
    radius,
    spacing,
    typography,
} from "../../theme";

import { ProgressBar } from "./ProgressBar";

export type WorldStatus =
    | "available"
    | "in-progress"
    | "completed"
    | "locked";

interface WorldCardProps {
    title: string;
    description: string;
    icon: ReactNode;
    status: WorldStatus;
    onPress: () => void;

    completedLessons?: number;
    totalLessons?: number;
    prerequisiteMessage?: string;
    accessibilityLabel?: string;
}

const statusLabels: Record<WorldStatus, string> = {
    available: "Available",
    "in-progress": "In Progress",
    completed: "Completed",
    locked: "Locked",
};

export function WorldCard({
    title,
    description,
    icon,
    status,
    onPress,
    completedLessons,
    totalLessons,
    prerequisiteMessage,
    accessibilityLabel,
}: WorldCardProps) {
    const hasValidTotalLessons =
        typeof totalLessons === "number" &&
        Number.isFinite(totalLessons) &&
        totalLessons > 0;

    const hasValidProgress =
        hasValidTotalLessons &&
        typeof completedLessons === "number" &&
        Number.isFinite(completedLessons);

    const normalizedCompleted = hasValidProgress
        ? Math.min(
            totalLessons,
            Math.max(0, completedLessons),
        )
        : 0;

    const progress = hasValidProgress
        ? (normalizedCompleted / totalLessons) * 100
        : 0;

    const isLocked = status === "locked";

    const showProgress =
        status === "in-progress" ||
        status === "completed";

    const actionLabel = {
        available: "Start",
        "in-progress": "Continue",
        completed: "Review",
        locked: "View requirements",
    }[status];

    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={
                accessibilityLabel ??
                [
                    title,
                    description,
                    statusLabels[status],
                    hasValidProgress
                        ? `${normalizedCompleted} of ${totalLessons} lessons completed`
                        : hasValidTotalLessons
                            ? `${totalLessons} lessons`
                            : undefined,
                    isLocked ? prerequisiteMessage : undefined,
                    actionLabel,
                ]
                    .filter(Boolean)
                    .join(". ")
            }
            accessibilityHint={
                isLocked
                    ? prerequisiteMessage ??
                    "View the prerequisite required to unlock this world."
                    : `Open ${title}.`
            }
            style={({ pressed }) => [
                styles.container,
                isLocked && styles.lockedContainer,
                pressed && styles.pressed,
            ]}
        >
            <View style={styles.header}>
                <View style={styles.iconContainer}>
                    {icon}
                </View>

                <View style={styles.titleContainer}>
                    <Text style={styles.title}>
                        {title}
                    </Text>

                    <Text style={styles.description}>
                        {description}
                    </Text>
                </View>

                <View
                    style={[
                        styles.statusBadge,
                        status === "completed" &&
                        styles.completedBadge,
                        isLocked && styles.lockedBadge,
                    ]}
                >
                    <Text
                        style={[
                            styles.statusText,
                            status === "completed" &&
                            styles.completedText,
                            isLocked && styles.lockedText,
                        ]}
                    >
                        {statusLabels[status]}
                    </Text>
                </View>
            </View>

            {showProgress && hasValidProgress && (
                <View style={styles.progressSection}>
                    <View style={styles.progressHeader}>
                        <Text style={styles.progressText}>
                            {normalizedCompleted} of{" "}
                            {totalLessons} lessons completed
                        </Text>

                        <Text style={styles.percentage}>
                            {Math.round(progress)}%
                        </Text>
                    </View>

                    <ProgressBar progress={progress} />
                </View>
            )}

            {isLocked && prerequisiteMessage && (
                <Text style={styles.prerequisite}>
                    {prerequisiteMessage}
                </Text>
            )}

            <View style={styles.footer}>
                {hasValidProgress && !showProgress ? (
                    <Text style={styles.lessonCount}>
                        {totalLessons} lessons
                    </Text>
                ) : (
                    <View />
                )}

                <Text style={styles.actionText}>
                    {actionLabel} →
                </Text>
            </View>
        </Pressable>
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

    lockedContainer: {
        backgroundColor: colors.surfaceSecondary,
    },

    pressed: {
        opacity: 0.75,
    },

    header: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: spacing.md,
    },

    iconContainer: {
        width: 48,
        height: 48,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.primarySoft,
        borderRadius: radius.md,
    },

    titleContainer: {
        flex: 1,
        gap: spacing.xs,
    },

    title: {
        color: colors.textPrimary,
        fontFamily: typography.family.heading,
        fontSize: typography.size.lg,
        lineHeight: typography.lineHeight.lg,
    },

    description: {
        color: colors.textSecondary,
        fontFamily: typography.family.body,
        fontSize: typography.size.sm,
        lineHeight: typography.lineHeight.sm,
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

    progressSection: {
        gap: spacing.sm,
    },

    progressHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    progressText: {
        flex: 1,
        color: colors.textSecondary,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.sm,
    },

    percentage: {
        color: colors.textPrimary,
        fontFamily: typography.family.bodyBold,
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
    },

    lessonCount: {
        color: colors.textMuted,
        fontFamily: typography.family.body,
        fontSize: typography.size.sm,
    },

    actionText: {
        color: colors.primary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.md,
    },
});
