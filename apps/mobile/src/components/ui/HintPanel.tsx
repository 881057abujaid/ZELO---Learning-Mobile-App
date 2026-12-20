import { useState } from "react";

import {
    StyleSheet,
    Text,
    View,
} from "react-native";

import { Button } from "./Button";

import {
    colors,
    radius,
    spacing,
    typography,
} from "../../theme";

interface HintPanelProps {
    hint: string;
}

export function HintPanel({
    hint,
}: HintPanelProps) {
    const [isVisible, setIsVisible] = useState(false);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>
                    Need a little help?
                </Text>

                <Text style={styles.description}>
                    Get a hint without revealing the answer.
                </Text>
            </View>

            {isVisible ? (
                <View
                    style={styles.hintContent}
                    accessibilityLiveRegion="polite"
                >
                    <Text style={styles.hintLabel}>
                        HINT
                    </Text>

                    <Text style={styles.hintText}>
                        {hint}
                    </Text>
                </View>
            ) : null}

            <Button
                title={isVisible ? "Hide Hint" : "Show Hint"}
                variant="outline"
                onPress={() => setIsVisible((previous) => !previous)}
                accessibilityLabel={
                    isVisible ? "Hide hint" : "Show hint"
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        padding: spacing.lg,
        backgroundColor: colors.surfaceSecondary,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        gap: spacing.md,
    },

    header: {
        gap: spacing.xs,
    },

    title: {
        color: colors.textPrimary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
    },

    description: {
        color: colors.textSecondary,
        fontFamily: typography.family.body,
        fontSize: typography.size.sm,
        lineHeight: typography.lineHeight.sm,
    },

    hintContent: {
        padding: spacing.md,
        backgroundColor: colors.surface,
        borderRadius: radius.sm,
        borderWidth: 1,
        borderColor: colors.border,
        gap: spacing.xs,
    },

    hintLabel: {
        color: colors.primary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.xs,
    },

    hintText: {
        color: colors.textPrimary,
        fontFamily: typography.family.body,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
    },
});
