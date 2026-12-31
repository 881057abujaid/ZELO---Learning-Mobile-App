import { StyleSheet } from "react-native";
import { spacing, colors, typography, radius } from "../../../theme";

export const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    header: {
        height: 58,
        paddingHorizontal: spacing.lg,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },

    backButton: {
        width: 40,
        height: 40,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: radius.full,
        backgroundColor: colors.surfaceSecondary,
    },

    headerTitle: {
        color: colors.textPrimary,
        fontFamily: typography.family.heading,
        fontSize: typography.size.lg,
    },

    headerSpacer: {
        width: 40,
    },

    scrollContent: {
        padding: spacing.lg,
        paddingBottom: spacing["3xl"],
        gap: spacing.xl,
    },

    worldOverview: {
        padding: spacing.xl,
        borderRadius: radius.xl,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },

    worldEyebrow: {
        color: colors.primary,
        fontFamily: typography.family.bodyExtraBold,
        fontSize: typography.size.xs,
        letterSpacing: 1,
    },

    worldTitle: {
        marginTop: spacing.sm,
        color: colors.textPrimary,
        fontFamily: typography.family.display,
        fontSize: typography.size["2xl"],
        lineHeight: typography.lineHeight["2xl"],
    },

    worldDescription: {
        marginTop: spacing.sm,
        color: colors.textSecondary,
        fontFamily: typography.family.body,
        fontSize: typography.size.md,
        lineHeight: typography.lineHeight.md,
    },

    overviewDivider: {
        height: 1,
        marginVertical: spacing.lg,
        backgroundColor: colors.border,
    },

    overviewStats: {
        flexDirection: "row",
        gap: spacing["2xl"],
    },

    statItem: {
        alignItems: "center",
        gap: spacing.xs,
    },

    statValue: {
        color: colors.textPrimary,
        fontFamily: typography.family.heading,
        fontSize: typography.size.lg,
    },

    statLabel: {
        color: colors.textSecondary,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.xs,
    },

    pathHeading: {
        gap: spacing.xs,
    },

    sectionTitle: {
        color: colors.textPrimary,
        fontFamily: typography.family.heading,
        fontSize: typography.size.xl,
    },

    sectionSubtitle: {
        color: colors.textSecondary,
        fontFamily: typography.family.body,
        fontSize: typography.size.sm,
        lineHeight: typography.lineHeight.md,
    },

    moduleList: {
        gap: spacing.lg,
    },

    moduleCard: {
        padding: spacing.lg,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        gap: spacing.lg,
    },

    moduleHeader: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: spacing.md,
    },

    moduleNumber: {
        width: 42,
        height: 42,
        borderRadius: radius.md,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.primarySoft,
    },

    moduleNumberText: {
        color: colors.primary,
        fontFamily: typography.family.bodyExtraBold,
        fontSize: typography.size.sm,
    },

    moduleHeading: {
        flex: 1,
        gap: spacing.xs,
    },

    moduleTitle: {
        color: colors.textPrimary,
        fontFamily: typography.family.heading,
        fontSize: typography.size.lg,
    },

    moduleDescription: {
        color: colors.textSecondary,
        fontFamily: typography.family.body,
        fontSize: typography.size.sm,
        lineHeight: typography.lineHeight.md,
    },

    lessonList: {
        gap: spacing.md,
    },

    lessonItem: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: spacing.md,
        paddingTop: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },

    lessonIndicator: {
        width: 30,
        height: 30,
        borderRadius: radius.full,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.surfaceSecondary,
    },

    lessonNumber: {
        color: colors.primary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.xs,
    },

    lessonContent: {
        flex: 1,
        gap: spacing.xs,
    },

    lessonTitle: {
        color: colors.textPrimary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.md,
    },

    lessonSummary: {
        color: colors.textSecondary,
        fontFamily: typography.family.body,
        fontSize: typography.size.sm,
        lineHeight: typography.lineHeight.md,
    },

    lessonMeta: {
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
        marginTop: spacing.xs,
    },

    difficulty: {
        color: colors.primary,
        fontFamily: typography.family.bodyBold,
        fontSize: typography.size.xs,
        textTransform: "capitalize",
    },

    metaSeparator: {
        color: colors.textMuted,
        fontSize: typography.size.xs,
    },

    duration: {
        color: colors.textMuted,
        fontFamily: typography.family.bodyMedium,
        fontSize: typography.size.xs,
    },

    noLessons: {
        color: colors.textMuted,
        fontFamily: typography.family.body,
        fontSize: typography.size.sm,
    },
});
