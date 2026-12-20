import {
    Pressable,
    StyleSheet,
    Text,
} from "react-native";

import {
    colors,
    radius,
    spacing,
    typography,
} from "../../theme";

export type ChallengeStatus =
    | "available"
    | "in-progress"
    | "completed"
    | "locked";

interface ChallengeCardProps {
    title: string;
    description: string;
    language: string;

    status: ChallengeStatus;

    durationLabel?: string;
    actionLabel?: string;

    onPress: () => void;

    accessibilityLabel?: string;
}

const statusLabels: Record<ChallengeStatus, string> = {
    available: "Available",
    "in-progress": "In Progress",
    completed: "Completed",
    locked: "Locked",
};

const actionLabels: Record<ChallengeStatus, string> = {
    available: "Start Challenge",
    "in-progress": "Continue Challenge",
    completed: "Review Challenge",
    locked: "Locked",
};

export function ChallengeCard({
    title,
    description,
    language,
    status,
    durationLabel,
    actionLabel,
    onPress,
    accessibilityLabel,
}: ChallengeCardProps) {
    const isLocked = status === "locked";

    const resolvedActionLabel =
        actionLabel ?? actionLabels[status];

    return (
        <Pressable
            style={({ pressed }) => [
                styles.container,
                pressed && !isLocked && styles.pressed,
                isLocked && styles.locked,
            ]}
            onPress={onPress}
            disabled={isLocked}
            accessibilityRole="button"
            accessibilityLabel={
                accessibilityLabel ??
                [
                    title,
                    description,
                    language,
                    statusLabels[status],
                    durationLabel,
                    resolvedActionLabel,
                ]
                    .filter(Boolean)
                    .join(". ")
            }
            accessibilityHint={
                isLocked
                    ? "This challenge is currently locked."
                    : `Opens ${title}.`
            }
            accessibilityState={{
                disabled: isLocked,
            }}
        >
            <Text style={styles.language}>
                {language}
            </Text>

            <Text style={styles.title}>
                {title}
            </Text>

            <Text style={styles.description}>
                {description}
            </Text>

            <Text style={styles.status}>
                {statusLabels[status]}
            </Text>

            {durationLabel && (
                <Text style={styles.duration}>
                    {durationLabel}
                </Text>
            )}

            <Text
                style={[
                    styles.action,
                    isLocked && styles.lockedAction,
                ]}
            >
                {resolvedActionLabel}
            </Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        padding: spacing.lg,
        gap: spacing.sm,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.lg,
    },

    pressed: {
        opacity: 0.85,
    },

    locked: {
        opacity: 0.65,
    },

    language: {
        alignSelf: "flex-start",
        color: colors.primary,
        backgroundColor: colors.primarySoft,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: radius.full,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.xs,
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

    status: {
        color: colors.textMuted,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.sm,
    },

    duration: {
        color: colors.textMuted,
        fontFamily: typography.family.body,
        fontSize: typography.size.xs,
    },

    action: {
        color: colors.primary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.sm,
        marginTop: spacing.xs,
    },

    lockedAction: {
        color: colors.textMuted,
    },
});
