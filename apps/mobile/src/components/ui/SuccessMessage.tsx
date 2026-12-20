import {
    StyleSheet,
    Text,
    View,
} from "react-native";

import { colors, radius, typography } from "../../theme";

interface SuccessMessageProps {
    message: string;
}

export function SuccessMessage({
    message,
}: SuccessMessageProps) {
    return (
        <View
            style={styles.container}
            accessibilityLiveRegion="polite"
        >
            <Text style={styles.message}>
                {message}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        backgroundColor: colors.successBackground,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.success,
    },
    message: {
        color: colors.textPrimary,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
        textAlign: "center",
    },
});
