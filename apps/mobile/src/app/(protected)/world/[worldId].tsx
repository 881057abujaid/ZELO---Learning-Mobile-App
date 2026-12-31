import { useLocalSearchParams } from "expo-router";

import WorldLearningPathScreen from "../../../features/curriculum/screens/WorldLearningPathScreen";

export default function WorldLearningPathRoute() {
    const params = useLocalSearchParams<{
        worldId?: string | string[];
    }>();

    const worldId = Array.isArray(params.worldId) ? params.worldId[0] ?? "" : params.worldId ?? "";

    return <WorldLearningPathScreen worldId={worldId} />
}