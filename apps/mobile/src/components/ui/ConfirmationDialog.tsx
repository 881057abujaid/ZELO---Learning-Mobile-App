import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { Button } from "./Button";
import { colors, radius, typography } from "../../theme";

interface ConfirmationDialogProps {
    visible: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    cancelLabel: string;
    onConfirm: () => void;
    onCancel: () => void;
}

export function ConfirmationDialog({
    visible,
    title,
    message,
    confirmLabel,
    cancelLabel,
    onConfirm,
    onCancel,
}: ConfirmationDialogProps) {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onCancel}
        >
            <ScrollView
                contentContainerStyle={styles.overlay}
                showsVerticalScrollIndicator={false}
            >
                <View
                    style={styles.dialog}
                    accessibilityViewIsModal
                >
                    <Text
                        style={styles.title}
                        accessibilityRole="header"
                    >
                        {title}
                    </Text>

                    <Text style={styles.message}>
                        {message}
                    </Text>

                    <View style={styles.actions}>
                        <Button
                            title={cancelLabel}
                            variant="outline"
                            onPress={onCancel}
                        />

                        <Button
                            title={confirmLabel}
                            variant="primary"
                            onPress={onConfirm}
                        />
                    </View>
                </View>
            </ScrollView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flexGrow: 1,
        justifyContent: "center",
        padding: 24,
        backgroundColor: "rgba(32, 20, 71, 0.45)",
    },
    dialog: {
        width: "100%",
        padding: 24,
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
    },
    title: {
        color: colors.textPrimary,
        fontFamily: typography.family.heading,
        fontSize: typography.size.xl,
        lineHeight: typography.lineHeight.xl,
        textAlign: "center",
    },
    message: {
        marginTop: 12,
        color: colors.textSecondary,
        fontFamily: typography.family.body,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
        textAlign: "center",
    },
    actions: {
        marginTop: 24,
        gap: 12,
    },
});
