import {
    ActivityIndicator,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { colors, typography } from "../../theme";

interface LoadingStateProps {
    message?: string;
}

export function LoadingState({
    message = "Please wait...",
}: LoadingStateProps) {
    return (
        <View
            style={styles.container}
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={message}
        >
            <ActivityIndicator
                size="large"
                color={colors.primary}
            />

            <Text style={styles.message}>
                {message}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
        gap: 16,
        backgroundColor: colors.background,
    },
    message: {
        color: colors.textSecondary,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
        textAlign: "center",
    },
});