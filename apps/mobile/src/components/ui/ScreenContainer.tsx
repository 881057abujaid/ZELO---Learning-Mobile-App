import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

import { colors } from "../../theme";

interface ScreenContainerProps {
    children: React.ReactNode;
    edges?: Edge[];
    style?: StyleProp<ViewStyle>;
}

export function ScreenContainer({
    children,
    edges = ["top", "bottom"],
    style,
}: ScreenContainerProps) {
    return (
        <SafeAreaView
            edges={edges}
            style={[styles.container, style]}
        >
            {children}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
});
