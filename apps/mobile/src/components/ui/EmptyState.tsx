import {
    StyleSheet,
    Text,
    View,
} from "react-native";

import { Button } from "./Button";
import { colors, typography } from "../../theme";

interface EmptyStateProps {
    title: string;
    description: string;
    actionLabel?: string;
    onAction?: () => void;
}

export function EmptyState({
    title,
    description,
    actionLabel,
    onAction,
}: EmptyStateProps) {
    const showAction = Boolean(actionLabel && onAction);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>
                {title}
            </Text>

            <Text style={styles.description}>
                {description}
            </Text>

            {showAction && (
                <View style={styles.action}>
                    <Button
                        title={actionLabel!}
                        onPress={onAction!}
                    />
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
        backgroundColor: colors.background,
    },
    title: {
        color: colors.textPrimary,
        fontFamily: typography.family.heading,
        fontSize: typography.size.xl,
        lineHeight: typography.lineHeight.xl,
        textAlign: "center",
    },
    description: {
        marginTop: 8,
        color: colors.textSecondary,
        fontFamily: typography.family.body,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
        textAlign: "center",
    },
    action: {
        marginTop: 24,
    },
});