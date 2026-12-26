import type { PublicDrawingCard } from "@/types/content";

export type NatureGroupId =
  | "leaves"
  | "flowers"
  | "weather"
  | "landscapes"
  | "natural-textures";

export interface NatureGroupMeta {
  id: NatureGroupId;
  heading: string;
  description: string;
  tone: "mint" | "yellow" | "lavender" | "coral" | "neutral";
}

export const NATURE_GROUP_DEFS: readonly NatureGroupMeta[] = [
  {
    id: "leaves",
    heading: "Leaves",
    description: "Maple leaves, ferns, and arching stems practicing curved midribs and veins.",
    tone: "mint",
  },
  {
    id: "flowers",
    heading: "Flowers",
    description: "Tulips, sunflowers, water lilies, and roses built on radial petal balance.",
    tone: "coral",
  },
  {
    id: "weather",
    heading: "Weather",
    description: "Clouds, raindrops, suns, and curling ocean waves.",
    tone: "lavender",
  },
  {
    id: "landscapes",
    heading: "Landscapes",
    description: "Mountain lakes, waterfalls, rock arches, and layered outdoor vignettes.",
    tone: "yellow",
  },
  {
    id: "natural-textures",
    heading: "Natural Textures",
    description: "Mushrooms, pine cones, bark, acorns, and patterned natural surfaces.",
    tone: "neutral",
  },
] as const;

const EXPLICIT_GROUP_BY_ID: Readonly<Record<string, NatureGroupId>> = {
  "maple-leaf": "leaves",
  "fern-frond": "leaves",
  "sprouting-seed": "leaves",
  "single-tulip": "flowers",
  "sunflower-head": "flowers",
  "water-lily": "flowers",
  "dandelion-clock": "flowers",
  "rose-in-bloom": "flowers",
  "raindrop-on-grass": "weather",
  "sun-behind-a-cloud": "weather",
  "rolling-ocean-wave": "weather",
  "mountain-lake": "landscapes",
  "waterfall-over-rocks": "landscapes",
  "desert-arch": "landscapes",
  "spotted-mushroom": "natural-textures",
  "branch-with-acorns": "natural-textures",
  "potted-cactus": "natural-textures",
  "spiral-seashell": "natural-textures",
  "pine-cone": "natural-textures",
  "twisted-oak": "natural-textures",
};

const TAG_TO_GROUP: readonly { group: NatureGroupId; tags: readonly string[] }[] = [
  {
    group: "flowers",
    tags: ["flower", "tulip", "rose", "sunflower", "lily", "dandelion", "petal", "bloom"],
  },
  {
    group: "leaves",
    tags: ["leaf", "leaves", "fern", "maple", "frond", "sprout", "seed", "vine"],
  },
  {
    group: "weather",
    tags: ["weather", "cloud", "rain", "raindrop", "sun", "wave", "ocean", "storm", "snow"],
  },
  {
    group: "landscapes",
    tags: ["mountain", "lake", "waterfall", "arch", "desert", "landscape", "cliff", "river", "rock"],
  },
  {
    group: "natural-textures",
    tags: ["mushroom", "pine-cone", "acorn", "bark", "wood", "cactus", "shell", "oak", "tree", "texture"],
  },
];

export interface NatureGroupResult<T> extends NatureGroupMeta {
  drawings: T[];
}

export interface BuildNatureGroupsOutput<T> {
  /** Only non-empty groups so the page never renders a blank H2 section. */
  groups: NatureGroupResult<T>[];
  unassigned: T[];
  coverage: {
    totalNature: number;
    groupCount: number;
  };
}

function classifyNature(
  drawing: Pick<PublicDrawingCard, "id" | "tags">,
): NatureGroupId | null {
  const mapped = EXPLICIT_GROUP_BY_ID[drawing.id];
  if (mapped) return mapped;

  const tagSet = new Set(drawing.tags.map((t) => t.toLowerCase()));
  for (const rule of TAG_TO_GROUP) {
    if (rule.tags.some((t) => tagSet.has(t))) {
      return rule.group;
    }
  }
  return null;
}

/**
 * Groups `nature` drawings deterministically into the five editorial groups
 * with zero duplicate IDs across sibling groups and zero empty H2s.
 */
export function buildNatureGroups<
  T extends Pick<PublicDrawingCard, "id" | "category" | "tags">,
>(drawings: readonly T[]): BuildNatureGroupsOutput<T> {
  const buckets = new Map<NatureGroupId, T[]>();
  for (const def of NATURE_GROUP_DEFS) {
    buckets.set(def.id, []);
  }
  const unassigned: T[] = [];
  const seen = new Set<string>();

  for (const drawing of drawings) {
    if (drawing.category !== "nature") continue;
    if (seen.has(drawing.id)) continue;
    seen.add(drawing.id);

    const groupId = classifyNature(drawing);
    if (groupId) {
      buckets.get(groupId)!.push(drawing);
    } else {
      unassigned.push(drawing);
    }
  }

  const groups: NatureGroupResult<T>[] = NATURE_GROUP_DEFS.map((def) => ({
    ...def,
    drawings: buckets.get(def.id) ?? [],
  })).filter((g) => g.drawings.length > 0);

  return {
    groups,
    unassigned,
    coverage: {
      totalNature: seen.size,
      groupCount: groups.length,
    },
  };
}
