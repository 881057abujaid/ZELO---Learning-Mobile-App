import { useRef, useState } from "react";
import type { ComponentRef } from "react";

import {
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import {
    colors,
    radius,
    spacing,
    typography,
} from "../../theme";

interface CodeEditorProps {
    value: string;
    onChangeText: (code: string) => void;
    languageLabel: string;
    label?: string;
    placeholder?: string;
    editable?: boolean;
}

const INDENT = "    ";

export function CodeEditor({
    value,
    onChangeText,
    languageLabel,
    label = "Code Editor",
    placeholder = "// Start writing your code...",
    editable = true,
}: CodeEditorProps) {
    const inputRef = useRef<ComponentRef<typeof TextInput>>(null);

    const [selection, setSelection] = useState({
        start: 0,
        end: 0,
    });

    const selectionRef = useRef({
        start: 0,
        end: 0,
    });

    const handleSelectionChange = (
        start: number,
        end: number,
    ) => {
        const nextSelection = {
            start,
            end,
        };

        selectionRef.current = nextSelection;
        setSelection(nextSelection);
    };

    const handleInsertIndent = () => {
        if (!editable) {
            return;
        }

        const start = Math.min(
            selectionRef.current.start,
            value.length,
        );

        const end = Math.min(
            Math.max(selectionRef.current.end, start),
            value.length,
        );

        const nextCode =
            value.slice(0, start) +
            INDENT +
            value.slice(end);

        const cursorPosition = start + INDENT.length;

        handleSelectionChange(
            cursorPosition,
            cursorPosition,
        );

        onChangeText(nextCode);

        requestAnimationFrame(() => {
            inputRef.current?.focus();
        });
    };

    return (
        <View style={styles.container}>
            {/* EDITOR HEADER */}

            <View style={styles.header}>
                <View style={styles.headerTitle}>
                    <Text style={styles.label}>
                        {label}
                    </Text>

                    <Text style={styles.subtitle}>
                        Write and edit your code
                    </Text>
                </View>

                <View style={styles.languageBadge}>
                    <Text style={styles.languageText}>
                        {languageLabel.toUpperCase()}
                    </Text>
                </View>
            </View>

            {/* EDITOR TOOLBAR */}

            <View style={styles.toolbar}>
                <Text style={styles.toolbarHint}>
                    Indentation
                </Text>

                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Insert four spaces"
                    accessibilityState={{
                        disabled: !editable,
                    }}
                    disabled={!editable}
                    onPress={handleInsertIndent}
                    style={({ pressed }) => [
                        styles.indentButton,
                        pressed && styles.indentButtonPressed,
                        !editable && styles.disabled,
                    ]}
                >
                    <Text style={styles.indentButtonText}>
                        Tab
                    </Text>
                </Pressable>
            </View>

            {/* CODE INPUT */}

            <TextInput
                ref={inputRef}
                style={styles.input}
                value={value}
                onChangeText={onChangeText}
                onSelectionChange={({ nativeEvent }) => {
                    handleSelectionChange(
                        nativeEvent.selection.start,
                        nativeEvent.selection.end,
                    );
                }}
                selection={selection}
                placeholder={placeholder}
                placeholderTextColor={colors.textMuted}
                multiline
                scrollEnabled
                textAlignVertical="top"
                autoCapitalize="none"
                autoCorrect={false}
                spellCheck={false}
                autoComplete="off"
                editable={editable}
                submitBehavior="newline"
                underlineColorAndroid="transparent"
                selectionColor={colors.primary}
                accessibilityLabel={`${languageLabel} code editor`}
                accessibilityHint="Edit your code here. Use the Tab button to insert indentation."
                accessibilityState={{
                    disabled: !editable,
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        overflow: "hidden",
        borderWidth: 1,
        borderColor: colors.borderStrong,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
    },

    header: {
        minHeight: 68,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },

    headerTitle: {
        flex: 1,
        gap: spacing.xs,
    },

    label: {
        color: colors.textPrimary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.md,
    },

    subtitle: {
        color: colors.textSecondary,
        fontFamily: typography.family.body,
        fontSize: typography.size.xs,
    },

    languageBadge: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: radius.sm,
        backgroundColor: colors.primarySoft,
    },

    languageText: {
        color: colors.primary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.xs,
    },

    toolbar: {
        minHeight: 44,
        paddingHorizontal: spacing.lg,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: colors.surfaceSecondary,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },

    toolbarHint: {
        color: colors.textMuted,
        fontFamily: typography.family.body,
        fontSize: typography.size.xs,
    },

    indentButton: {
        minWidth: 48,
        minHeight: 32,
        paddingHorizontal: spacing.md,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: colors.borderStrong,
        borderRadius: radius.sm,
        backgroundColor: colors.surface,
    },

    indentButtonText: {
        color: colors.primary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.sm,
    },

    indentButtonPressed: {
        backgroundColor: colors.primarySoft,
    },

    disabled: {
        opacity: 0.5,
    },

    input: {
        height: 300,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.lg,
        color: colors.textPrimary,
        backgroundColor: colors.surface,
        fontFamily: typography.family.code,
        fontSize: typography.size.sm,
        lineHeight: 23,
        textAlignVertical: "top",
    },
});
