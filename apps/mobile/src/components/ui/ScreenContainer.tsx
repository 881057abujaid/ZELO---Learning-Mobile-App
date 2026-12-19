import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

import { colors } from "../../theme";

interface ScreenContainterProps {
    children: React.ReactNode;
    edges?: Edge[];
    style?: StyleProp<ViewStyle>;
}

export function ScreenContainter({
    children,
    edges = ["top", "bottom"],
    style,
}: ScreenContainterProps) {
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
