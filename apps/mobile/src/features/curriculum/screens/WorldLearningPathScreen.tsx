import { useCallback, useEffect, useState } from "react";

import {
    ScrollView,
    Text,
    Pressable,
    View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { styles } from "./WorldLearningPathScreen.styles";

import {
    getWorldDetails,
    type WorldDetail,
} from "../api/curriculum-api";

import { ScreenContainer } from "../../../components/ui/ScreenContainer";
import { LoadingState } from "../../../components/ui/LoadingState";
import { ErrorState } from "../../../components/ui/ErrorState";
import { EmptyState } from "../../../components/ui/EmptyState";

import { colors } from "../../../theme";

interface WorldLearningPathScreenProps {
    worldId: string;
}

interface WorldLoadError {
    worldId: string;
    message: string;
}

export default function WorldLearningPathScreen({
    worldId,
}: WorldLearningPathScreenProps) {
    const router = useRouter();

    const [world, setWorld] = useState<WorldDetail | null>(null);
    const [loadedWorldId, setLoadedWorldId] = useState<string | null>(null);
    const [error, setError] = useState<WorldLoadError | null>(null);

    const fetchWorldDetails = useCallback(async () => {
        try {
            const result = await getWorldDetails(worldId);
            setWorld(result);
            setLoadedWorldId(worldId);
            setError(null);
        } catch (err: unknown) {
            setError({
                worldId,
                message:
                    err instanceof Error
                        ? err.message
                        : "Unable to load this learning path.",
            });
        }
    }, [worldId]);

    useEffect(() => {
        let isActive = true;

        const loadWorld = async () => {
            try {
                const result = await getWorldDetails(worldId);

                if (!isActive) return;

                setWorld(result);
                setLoadedWorldId(worldId);
                setError(null);
            } catch (err: unknown) {
                if (!isActive) return;

                setError({
                    worldId,
                    message:
                        err instanceof Error
                            ? err.message
                            : "Unable to load this learning path.",
                });
            }
        };

        void loadWorld();

        return () => {
            isActive = false;
        };
    }, [worldId]);

    const handleBack = () => {
        router.back();
    };

    const isLoading =
        loadedWorldId !== worldId && error?.worldId !== worldId;

    const currentError =
        error?.worldId === worldId ? error.message : null;

    if (isLoading) {
        return (
            <ScreenContainer>
                <LoadingState message="Loading your learning path..." />
            </ScreenContainer>
        );
    }

    if (currentError) {
        return (
            <ScreenContainer>
                <ErrorState
                    title="Unable to load learning path"
                    description={currentError}
                    retryLabel="Try Again"
                    onRetry={() => {
                        setError(null);
                        void fetchWorldDetails();
                    }}
                />
            </ScreenContainer>
        );
    }

    if (!world || loadedWorldId !== worldId) {
        return (
            <ScreenContainer>
                <EmptyState
                    title="World not found"
                    description="This learning world is currently unavailable."
                />
            </ScreenContainer>
        );
    }

    const totalLessons = world.modules.reduce(
        (total, module) => total + module.lessons.length,
        0,
    );

    return (
        <ScreenContainer edges={["top", "bottom"]}>
            <View style={styles.container}>
                <View style={styles.header}>
                    <Pressable
                        onPress={handleBack}
                        style={styles.backButton}
                        accessibilityRole="button"
                        accessibilityLabel="Go back"
                    >
                        <Ionicons
                            name="arrow-back"
                            size={22}
                            color={colors.textPrimary}
                        />
                    </Pressable>

                    <Text style={styles.headerTitle}>
                        Learning Path
                    </Text>

                    <View style={styles.headerSpacer} />
                </View>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    <View style={styles.worldOverview}>
                        <Text style={styles.worldEyebrow}>
                            WORLD {String(world.order).padStart(2, "0")}
                        </Text>

                        <Text style={styles.worldTitle}>
                            {world.title}
                        </Text>

                        <Text style={styles.worldDescription}>
                            {world.description}
                        </Text>

                        <View style={styles.overviewDivider} />

                        <View style={styles.overviewStats}>
                            <View style={styles.statItem}>
                                <Ionicons
                                    name="layers-outline"
                                    size={19}
                                    color={colors.primary}
                                />

                                <Text style={styles.statValue}>
                                    {world.modules.length}
                                </Text>

                                <Text style={styles.statLabel}>
                                    Modules
                                </Text>
                            </View>

                            <View style={styles.statItem}>
                                <Ionicons
                                    name="book-outline"
                                    size={19}
                                    color={colors.primary}
                                />

                                <Text style={styles.statValue}>
                                    {totalLessons}
                                </Text>

                                <Text style={styles.statLabel}>
                                    Lessons
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.pathHeading}>
                        <Text style={styles.sectionTitle}>
                            Your Learning Journey
                        </Text>

                        <Text style={styles.sectionSubtitle}>
                            Follow the modules in order and build your skills step by step.
                        </Text>
                    </View>

                    {world.modules.length === 0 ? (
                        <EmptyState
                            title="No lessons available yet"
                            description="Learning content for this world is being prepared."
                        />
                    ) : (
                        <View style={styles.moduleList}>
                            {world.modules.map((module, moduleIndex) => (
                                <View
                                    key={module.id}
                                    style={styles.moduleCard}
                                >
                                    <View style={styles.moduleHeader}>
                                        <View style={styles.moduleNumber}>
                                            <Text style={styles.moduleNumberText}>
                                                {String(moduleIndex + 1).padStart(2, "0")}
                                            </Text>
                                        </View>

                                        <View style={styles.moduleHeading}>
                                            <Text style={styles.moduleTitle}>
                                                {module.title}
                                            </Text>

                                            <Text style={styles.moduleDescription}>
                                                {module.description}
                                            </Text>
                                        </View>
                                    </View>

                                    {module.lessons.length === 0 ? (
                                        <Text style={styles.noLessons}>
                                            Lessons will be available soon.
                                        </Text>
                                    ) : (
                                        <View style={styles.lessonList}>
                                            {module.lessons.map((lesson, lessonIndex) => (
                                                <View
                                                    key={lesson.id}
                                                    style={styles.lessonItem}
                                                >
                                                    <View style={styles.lessonIndicator}>
                                                        <Text style={styles.lessonNumber}>
                                                            {lessonIndex + 1}
                                                        </Text>
                                                    </View>

                                                    <View style={styles.lessonContent}>
                                                        <Text style={styles.lessonTitle}>
                                                            {lesson.title}
                                                        </Text>

                                                        <Text style={styles.lessonSummary}>
                                                            {lesson.summary}
                                                        </Text>

                                                        <View style={styles.lessonMeta}>
                                                            <Text style={styles.difficulty}>
                                                                {lesson.difficulty}
                                                            </Text>

                                                            {lesson.estimatedMinutes !== undefined && (
                                                                <>
                                                                    <Text style={styles.metaSeparator}>
                                                                        ·
                                                                    </Text>

                                                                    <Text style={styles.duration}>
                                                                        {lesson.estimatedMinutes} min
                                                                    </Text>
                                                                </>
                                                            )}
                                                        </View>
                                                    </View>
                                                </View>
                                            ))}
                                        </View>
                                    )}
                                </View>
                            ))}
                        </View>
                    )}
                </ScrollView>
            </View>
        </ScreenContainer>
    );
}