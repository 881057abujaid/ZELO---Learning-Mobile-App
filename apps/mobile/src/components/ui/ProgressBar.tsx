import { StyleSheet, Text, View } from "react-native";

import { colors, radius, typography } from "../../theme";

interface ProgressBarProps {
    progress: number;
    height?: number;
    showLabel?: boolean;
}

export function ProgressBar({
    progress,
    height = 8,
    showLabel = false,
}: ProgressBarProps) {
    const normalizedProgress = Number.isFinite(progress)
        ? Math.min(100, Math.max(0, progress))
        : 0;

    return (
        <View style={styles.wrapper}>
            {showLabel && (
                <Text style={styles.label}>
                    {Math.round(normalizedProgress)}%
                </Text>
            )}

            <View
                style={[
                    styles.track,
                    { height },
                ]}
                accessible
                accessibilityRole="progressbar"
                accessibilityLabel="Learning progress"
                accessibilityValue={{
                    min: 0,
                    max: 100,
                    now: normalizedProgress,
                    text: `${Math.round(normalizedProgress)}%`,
                }}
            >
                <View
                    style={[
                        styles.fill,
                        {
                            width: `${normalizedProgress}%`,
                            height,
                        },
                    ]}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        width: "100%",
        gap: 6,
    },
    track: {
        width: "100%",
        backgroundColor: colors.primarySoft,
        borderRadius: radius.full,
        overflow: "hidden",
    },
    fill: {
        backgroundColor: colors.primary,
        borderRadius: radius.full,
    },
    label: {
        alignSelf: "flex-end",
        color: colors.textMuted,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.sm,
        lineHeight: typography.lineHeight.sm,
    },
});