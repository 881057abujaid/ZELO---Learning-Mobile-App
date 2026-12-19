import {
    StyleSheet,
    Text,
    View,
} from "react-native";

import { Button } from "./Button";
import { colors, typography } from "../../theme";

interface ErrorStateProps {
    title: string;
    description: string;
    retryLabel?: string;
    onRetry?: () => void;
}

export function ErrorState({
    title,
    description,
    retryLabel,
    onRetry,
}: ErrorStateProps) {
    const showRetry = Boolean(retryLabel && onRetry);

    return (
        <View
            style={styles.container}
            accessibilityLiveRegion="assertive"
        >
            <Text
                style={styles.title}
                accessibilityRole="header"
            >
                {title}
            </Text>

            <Text style={styles.description}>
                {description}
            </Text>

            {showRetry && (
                <View style={styles.action}>
                    <Button
                        title={retryLabel!}
                        onPress={() => onRetry?.()}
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
        color: colors.error,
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