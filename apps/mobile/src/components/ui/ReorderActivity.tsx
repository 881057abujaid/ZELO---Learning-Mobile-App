import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import {
    colors,
    radius,
    spacing,
    typography,
} from "../../theme";

export interface ReorderItem {
    id: string;
    label: string;
}

interface ReorderActivityProps {
    items: ReorderItem[];
    onOrderChange: (items: ReorderItem[]) => void;
    disabled?: boolean;
    accessibilityLabel: string;
}

export function ReorderActivity({
    items,
    onOrderChange,
    disabled = false,
    accessibilityLabel,
}: ReorderActivityProps) {
    const moveItem = (
        index: number,
        direction: "up" | "down",
    ) => {
        if (disabled) {
            return;
        }

        const targetIndex =
            direction === "up" ? index - 1 : index + 1;

        if (
            targetIndex < 0 ||
            targetIndex >= items.length
        ) {
            return;
        }

        const updatedItems = [...items];

        [
            updatedItems[index],
            updatedItems[targetIndex],
        ] = [
                updatedItems[targetIndex],
                updatedItems[index],
            ];

        onOrderChange(updatedItems);
    };

    return (
        <View
            style={styles.container}
            accessibilityLabel={accessibilityLabel}
            accessibilityRole="group"
        >
            <Text style={styles.instruction}>
                Arrange the items in the correct order.
            </Text>

            {items.map((item, index) => {
                const isFirst = index === 0;
                const isLast = index === items.length - 1;

                return (
                    <View
                        key={item.id}
                        style={[
                            styles.item,
                            disabled && styles.disabledItem,
                        ]}
                    >
                        <Text style={styles.position}>
                            {index + 1}
                        </Text>

                        <Text style={styles.itemLabel}>
                            {item.label}
                        </Text>

                        <View style={styles.controls}>
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={`Move ${item.label} up`}
                                accessibilityState={{
                                    disabled: disabled || isFirst,
                                }}
                                disabled={disabled || isFirst}
                                onPress={() => moveItem(index, "up")}
                                style={({ pressed }) => [
                                    styles.control,
                                    (disabled || isFirst) &&
                                    styles.disabledControl,
                                    pressed && styles.pressed,
                                ]}
                            >
                                <Text style={styles.controlText}>
                                    ↑
                                </Text>
                            </Pressable>

                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel={`Move ${item.label} down`}
                                accessibilityState={{
                                    disabled: disabled || isLast,
                                }}
                                disabled={disabled || isLast}
                                onPress={() => moveItem(index, "down")}
                                style={({ pressed }) => [
                                    styles.control,
                                    (disabled || isLast) &&
                                    styles.disabledControl,
                                    pressed && styles.pressed,
                                ]}
                            >
                                <Text style={styles.controlText}>
                                    ↓
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        gap: spacing.md,
    },

    instruction: {
        color: colors.textSecondary,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
    },

    item: {
        minHeight: 56,
        flexDirection: "row",
        alignItems: "center",
        padding: spacing.md,
        gap: spacing.md,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.md,
    },

    position: {
        width: 28,
        height: 28,
        textAlign: "center",
        textAlignVertical: "center",
        overflow: "hidden",
        borderRadius: radius.full,
        backgroundColor: colors.primarySoft,
        color: colors.primary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.sm,
    },

    itemLabel: {
        flex: 1,
        color: colors.textPrimary,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
    },

    controls: {
        flexDirection: "row",
        gap: spacing.xs,
    },

    control: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.primarySoft,
        borderRadius: radius.sm,
    },

    controlText: {
        color: colors.primary,
        fontSize: typography.size.lg,
        fontFamily: typography.family.bodyBold,
    },

    disabledControl: {
        opacity: 0.35,
    },

    disabledItem: {
        opacity: 0.65,
    },

    pressed: {
        opacity: 0.7,
    },
});
