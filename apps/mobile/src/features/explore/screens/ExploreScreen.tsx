import {
    Image,
    ScrollView,
    Text,
    Pressable,
    View,
    ActivityIndicator,
} from "react-native";

import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../../../theme";

import { exploreStyles as styles } from "./ExploreScreen.styles";
import { AppHeader } from "../../../components/navigation/AppHeader";
import { BottomNavigation } from "../../../components/navigation/BottomNavigation";

import {
    getCurriculumWorlds,
    type CurriculumWorld,
} from "../../curriculum/api/curriculum-api";

const worldVisuals = [
    {
        image: require("../../../../assets/worlds/world-html.webp"),
        technology: "HTML",
        accent: "#6B45F5",
        background: "#F0EAFF",
    },
    {
        image: require("../../../../assets/worlds/world-css.webp"),
        technology: "CSS",
        accent: "#F28A25",
        background: "#FFF5E7",
    },
    {
        image: require("../../../../assets/worlds/world-javascript.webp"),
        technology: "JavaScript",
        accent: "#348AFF",
        background: "#EAF4FF",
    },
    {
        image: require("../../../../assets/worlds/world-react.webp"),
        technology: "React",
        accent: "#16A66A",
        background: "#E9F9F1",
    },
];

export default function ExploreScreen() {
    const router = useRouter();

    const [worlds, setWorlds] = useState<CurriculumWorld[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [retryKey, setRetryKey] = useState(0);

    useEffect(() => {
        let isActive = true;

        async function loadWorlds() {
            try {
                const data = await getCurriculumWorlds();

                if (isActive) {
                    setWorlds(data);
                    setError(null);
                }
            } catch {
                if (isActive) {
                    setError("We couldn't load the learning worlds. Please try again.");
                }
            } finally {
                if (isActive) {
                    setIsLoading(false);
                }
            }
        }

        void loadWorlds();

        return () => {
            isActive = false;
        };
    }, [retryKey]);

    function openWorld(worldId: string) {
        router.push({
            pathname: "/world/[worldId]",
            params: { worldId },
        });
    }

    return (
        <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
            <View style={styles.container}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    <AppHeader showSearch showNotifications showProfile />

                    <View style={styles.titleSection}>
                        <Text style={styles.pageTitle}>Explore</Text>
                        <Text style={styles.pageSubtitle}>
                            Choose your next skill.
                        </Text>
                    </View>

                    {isLoading ? (
                        <View style={styles.stateContainer}>
                            <ActivityIndicator
                                size="large"
                                color={colors.primary}
                            />
                            <Text style={styles.stateText}>
                                Loading learning worlds...
                            </Text>
                        </View>
                    ) : error ? (
                        <View style={styles.stateContainer}>
                            <Ionicons
                                name="cloud-offline-outline"
                                size={32}
                                color={colors.textSecondary}
                            />

                            <Text style={styles.stateText}>{error}</Text>

                            <Pressable
                                onPress={() => {
                                    setIsLoading(true);
                                    setRetryKey((previous) => previous + 1);
                                }}
                                style={styles.retryButton}
                            >
                                <Text style={styles.retryButtonText}>
                                    Try again
                                </Text>
                            </Pressable>
                        </View>
                    ) : worlds.length === 0 ? (
                        <View style={styles.stateContainer}>
                            <Ionicons
                                name="library-outline"
                                size={32}
                                color={colors.textSecondary}
                            />

                            <Text style={styles.stateText}>
                                Learning worlds are being prepared. Check back soon.
                            </Text>
                        </View>
                    ) : (
                        <View style={styles.worldList}>
                            {worlds.map((world) => (
                                <WorldCard
                                    key={world.id}
                                    world={world}
                                    onPress={() => openWorld(world.id)}
                                />
                            ))}
                        </View>
                    )}
                </ScrollView>

                <BottomNavigation activeTab="explore" />
            </View>
        </SafeAreaView>
    );
}

interface WorldCardProps {
    world: CurriculumWorld;
    onPress: () => void;
}

function WorldCard({ world, onPress }: WorldCardProps) {
    const visual = worldVisuals[world.order - 1] ?? worldVisuals[0];

    return (
        <Pressable
            style={[
                styles.worldCard,
                { backgroundColor: visual.background },
                world.status === "locked" && { opacity: 0.65 },
            ]}
            disabled={world.status === "locked"}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={`${world.title}, ${visual.technology} world`}
            accessibilityState={{ disabled: world.status === "locked" }}
        >
            <View style={styles.worldIllustration}>
                <Image
                    source={visual.image}
                    style={styles.worldImage}
                    resizeMode="cover"
                    accessibilityLabel={`${world.title} illustration`}
                />

                <View
                    style={[
                        styles.worldNumberBadge,
                        { backgroundColor: visual.accent },
                    ]}
                >
                    <Text style={styles.worldNumberText}>
                        {world.order}
                    </Text>
                </View>
            </View>

            <View style={styles.worldContent}>
                <Text
                    style={[
                        styles.worldEyebrow,
                        { color: visual.accent },
                    ]}
                >
                    WORLD {String(world.order).padStart(2, "0")} ·{" "}
                    {visual.technology.toUpperCase()}
                </Text>

                <Text style={styles.worldTitle}>
                    {world.title}
                </Text>

                <Text
                    style={styles.worldDescription}
                    numberOfLines={2}
                >
                    {world.description}
                </Text>

                <View style={styles.progressSection}>
                    <View style={styles.progressTrack}>
                        <View
                            style={[
                                styles.progressFill,
                                {
                                    backgroundColor: visual.accent,
                                    width: `${world.progressPercent}%`,
                                },
                            ]}
                        />
                    </View>

                    <Text style={styles.progressLabel}>
                        {world.progressPercent > 0
                            ? `${world.progressPercent}% completed`
                            : "Progress unavailable"}
                    </Text>
                </View>
            </View>

            <View style={styles.worldRightSection}>
                {world.status === "locked" ? (
                    <Ionicons
                        name="lock-closed"
                        size={18}
                        color={colors.textSecondary}
                    />
                ) : (
                    <View style={styles.arrowButton}>
                        <Ionicons
                            name="chevron-forward"
                            size={21}
                            color={colors.primary}
                        />
                    </View>
                )}
            </View>
        </Pressable>
    );
}