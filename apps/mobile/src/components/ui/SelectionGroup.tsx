import { StyleSheet, View } from "react-native";

import { AnswerOption } from "./AnswerOption";
import { spacing } from "../../theme";

interface SelectionOption {
    value: string;
    label: string;
    disabled?: boolean;
}

interface SelectionGroupProps {
    options: SelectionOption[];
    selectedValues: string[];
    onSelectionChange: (values: string[]) => void;
    selectionType?: "single" | "multiple";
    disabled?: boolean;
    accessibilityLabel: string;
}

export function SelectionGroup({
    options,
    selectedValues,
    onSelectionChange,
    selectionType = "single",
    disabled = false,
    accessibilityLabel,
}: SelectionGroupProps) {
    const handleSelection = (value: string) => {
        if (disabled) {
            return;
        }

        if (selectionType === "single") {
            onSelectionChange([value]);
            return;
        }

        const isSelected = selectedValues.includes(value);

        const updatedValues = isSelected
            ? selectedValues.filter((item) => item !== value)
            : [...selectedValues, value];

        onSelectionChange(updatedValues);
    };

    return (
        <View
            accessibilityLabel={accessibilityLabel}
            accessibilityRole="group"
            style={styles.container}
        >
            {options.map((option) => (
                <AnswerOption
                    key={option.value}
                    label={option.label}
                    selected={selectedValues.includes(option.value)}
                    selectionType={selectionType}
                    disabled={disabled || Boolean(option.disabled)}
                    onPress={() => handleSelection(option.value)}
                />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        gap: spacing.md,
    },
});
