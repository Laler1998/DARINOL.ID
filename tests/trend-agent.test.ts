import { describe, expect, it } from "vitest";
import {
  agentRequestSchema,
  getRadarSnapshot,
  inspectRadarTopic,
  searchRadarTopics,
  type AgentTopic,
} from "@/lib/trend-agent";

const topics: AgentTopic[] = [
  {
    id: "food-trend",
    name: "Kuliner viral",
    category: "Food",
    radar_type: "news",
    score: 72,
    growth: "Naik",
    growth_status: "measured",
    growth_percent: 28,
    total_articles: 5,
    total_sources: 3,
    whyViral: ["Dibahas beberapa media"],
    articles: [{ title: "Menu baru ramai dibahas", source: "Media A", url: "https://example.com/a" }],
  },
  {
    id: "game-trend",
    name: "Game baru",
    category: "Gaming",
    radar_type: "culture",
    score: 24,
    culture_score: 91,
    growth: "Belum diukur",
    growth_status: "unavailable",
    articles: [{ title: "Trailer game baru", source: "Media B", url: "javascript:alert(1)" }],
  },
];

describe("Darinol trend agent data tools", () => {
  it("ranks culture topics by their culture score and only exposes measured growth", () => {
    const snapshot = getRadarSnapshot(topics);

    expect(snapshot.topics.map((topic) => topic.id)).toEqual(["game-trend", "food-trend"]);
    expect(snapshot.topics[0].growthPercent).toBeNull();
    expect(snapshot.topics[0].sources[0].url).toBeUndefined();
    expect(snapshot.topics[1].growthPercent).toBe(28);
  });

  it("searches topic evidence and inspects a topic by ID", () => {
    expect(searchRadarTopics(topics, "menu baru").topics.map((topic) => topic.id)).toEqual(["food-trend"]);
    expect(inspectRadarTopic(topics, "food-trend")?.sources[0].source).toBe("Media A");
    expect(inspectRadarTopic(topics, "missing")).toBeNull();
  });

  it("rejects oversized topic context and history", () => {
    const topic = topics[0];
    expect(agentRequestSchema.safeParse({
      message: "Tanya",
      topics: Array.from({ length: 31 }, () => topic),
    }).success).toBe(false);

    expect(agentRequestSchema.safeParse({
      message: "Tanya",
      topics: [],
      history: Array.from({ length: 9 }, () => ({ role: "user", content: "Halo" })),
    }).success).toBe(false);
  });
});
