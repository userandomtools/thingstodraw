import type { PublicDrawingCard } from "@/types/content";

export type SpaceGroupId =
  | "moon-phases"
  | "star-shapes"
  | "planets"
  | "spacecraft"
  | "observing-the-sky";

export interface SpaceGroupMeta {
  id: SpaceGroupId;
  heading: string;
  description: string;
  tone: "mint" | "yellow" | "lavender" | "coral" | "neutral";
}

export const SPACE_GROUP_DEFS: readonly SpaceGroupMeta[] = [
  {
    id: "moon-phases",
    heading: "Moon Phases",
    description: "Crescents, cratered full moons, eclipses, and shadow curve studies.",
    tone: "yellow",
  },
  {
    id: "star-shapes",
    heading: "Star Shapes",
    description: "Five-point stars, shooting stars, binary pairs, and constellations.",
    tone: "lavender",
  },
  {
    id: "planets",
    heading: "Planets",
    description: "Ringed spheres, Earth from orbit, swirling galaxies, and nebulae.",
    tone: "mint",
  },
  {
    id: "spacecraft",
    heading: "Spacecraft",
    description: "Rockets, satellites, lunar rovers, space stations, and tethered astronauts.",
    tone: "coral",
  },
  {
    id: "observing-the-sky",
    heading: "Observing the Sky",
    description: "Telescopes, helmets, flags, and meteor trails.",
    tone: "neutral",
  },
] as const;

const EXPLICIT_GROUP_BY_ID: Readonly<Record<string, SpaceGroupId>> = {
  "crescent-moon": "moon-phases",
  "cratered-full-moon": "moon-phases",
  "solar-eclipse": "moon-phases",
  "five-point-star": "star-shapes",
  "shooting-star": "star-shapes",
  "small-constellation": "star-shapes",
  "binary-stars": "star-shapes",
  "ringed-planet": "planets",
  "earth-from-orbit": "planets",
  "spiral-galaxy": "planets",
  "nebula-over-mountains": "planets",
  "launching-rocket": "spacecraft",
  "orbiting-satellite": "spacecraft",
  "lunar-rover": "spacecraft",
  "space-station": "spacecraft",
  "astronaut-on-a-tether": "spacecraft",
  "lunar-flag": "observing-the-sky",
  "meteor-with-a-trail": "observing-the-sky",
  "astronaut-helmet": "observing-the-sky",
  "telescope-on-tripod": "observing-the-sky",
};

const TAG_TO_GROUP: readonly { group: SpaceGroupId; tags: readonly string[] }[] = [
  {
    group: "spacecraft",
    tags: ["rocket", "satellite", "rover", "station", "astronaut", "spacecraft", "ship", "capsule"],
  },
  {
    group: "moon-phases",
    tags: ["moon", "crescent", "eclipse", "crater", "lunar"],
  },
  {
    group: "star-shapes",
    tags: ["star", "stars", "constellation", "shooting-star", "binary"],
  },
  {
    group: "planets",
    tags: ["planet", "saturn", "earth", "globe", "galaxy", "nebula", "ring"],
  },
  {
    group: "observing-the-sky",
    tags: ["telescope", "helmet", "meteor", "flag", "observatory", "sky"],
  },
];

export interface SpaceGroupResult<T> extends SpaceGroupMeta {
  drawings: T[];
}

export interface BuildSpaceGroupsOutput<T> {
  /** Only non-empty groups so the page never renders a blank H2 section. */
  groups: SpaceGroupResult<T>[];
  unassigned: T[];
  coverage: {
    totalSpace: number;
    groupCount: number;
  };
}

function classifySpace(
  drawing: Pick<PublicDrawingCard, "id" | "tags">,
): SpaceGroupId | null {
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
 * Groups `space` drawings deterministically into the five editorial groups
 * with zero duplicate IDs across sibling groups and zero empty H2s.
 */
export function buildSpaceGroups<
  T extends Pick<PublicDrawingCard, "id" | "category" | "tags">,
>(drawings: readonly T[]): BuildSpaceGroupsOutput<T> {
  const buckets = new Map<SpaceGroupId, T[]>();
  for (const def of SPACE_GROUP_DEFS) {
    buckets.set(def.id, []);
  }
  const unassigned: T[] = [];
  const seen = new Set<string>();

  for (const drawing of drawings) {
    if (drawing.category !== "space") continue;
    if (seen.has(drawing.id)) continue;
    seen.add(drawing.id);

    const groupId = classifySpace(drawing);
    if (groupId) {
      buckets.get(groupId)!.push(drawing);
    } else {
      unassigned.push(drawing);
    }
  }

  const groups: SpaceGroupResult<T>[] = SPACE_GROUP_DEFS.map((def) => ({
    ...def,
    drawings: buckets.get(def.id) ?? [],
  })).filter((g) => g.drawings.length > 0);

  return {
    groups,
    unassigned,
    coverage: {
      totalSpace: seen.size,
      groupCount: groups.length,
    },
  };
}
