import { FormField } from "./FormField";

interface FillBlankInputProps {
    label: string;
    value: string;
    onChangeText: (value: string) => void;
    placeholder?: string;
    helperText?: string;
    error?: string;
    disabled?: boolean;
}

export function FillBlankInput({
    label,
    value,
    onChangeText,
    placeholder = "Type your answer...",
    helperText,
    error,
    disabled = false,
}: FillBlankInputProps) {
    return (
        <FormField
            label={label}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            helperText={helperText}
            error={error}
            disabled={disabled}
        />
    );
}
