import type { PublicDrawingCard } from "@/types/content";

export type AnimalGroupId =
  | "pets"
  | "garden-visitors"
  | "birds"
  | "ocean-animals"
  | "wildlife";

export interface AnimalGroupMeta {
  id: AnimalGroupId;
  heading: string;
  description: string;
  tone: "mint" | "yellow" | "lavender" | "coral" | "neutral";
}

export const ANIMAL_GROUP_DEFS: readonly AnimalGroupMeta[] = [
  {
    id: "pets",
    heading: "Pets",
    description: "Cozy cats, rabbits, and companion animals built from rounded ovals.",
    tone: "mint",
  },
  {
    id: "garden-visitors",
    heading: "Garden Visitors",
    description: "Turtles, frogs, snails, and small backyard creatures with simple shells or spots.",
    tone: "yellow",
  },
  {
    id: "birds",
    heading: "Birds",
    description: "Perching owls, hummingbirds, penguins, and long-legged wading birds.",
    tone: "lavender",
  },
  {
    id: "ocean-animals",
    heading: "Ocean Animals",
    description: "Crabs, octopuses, whales, and curving sea silhouettes.",
    tone: "coral",
  },
  {
    id: "wildlife",
    heading: "Wildlife",
    description: "Foxes, deer, pandas, bats, and larger creatures in motion.",
    tone: "neutral",
  },
] as const;

const EXPLICIT_GROUP_BY_ID: Readonly<Record<string, AnimalGroupId>> = {
  "sleepy-tabby-cat": "pets",
  "loaf-rabbit": "pets",
  "happy-puppy": "pets",
  "spotted-gecko": "garden-visitors",
  "round-turtle": "garden-visitors",
  "garden-snail": "garden-visitors",
  "little-frog": "garden-visitors",
  "round-owl": "birds",
  "waddling-penguin": "birds",
  "hummingbird-at-a-flower": "birds",
  "heron-taking-off": "birds",
  "smiling-crab": "ocean-animals",
  "octopus-reaching-up": "ocean-animals",
  "sea-turtle": "ocean-animals",
  "curled-fox": "wildlife",
  "grazing-deer": "wildlife",
  "seated-panda": "wildlife",
  "hanging-bat": "wildlife",
  "loping-horse": "wildlife",
};

const TAG_TO_GROUP: readonly { group: AnimalGroupId; tags: readonly string[] }[] = [
  {
    group: "ocean-animals",
    tags: ["ocean", "sea", "crab", "octopus", "whale", "fish", "dolphin", "jellyfish", "seal", "marine"],
  },
  {
    group: "birds",
    tags: ["bird", "owl", "penguin", "heron", "hummingbird", "duck", "swan", "sparrow", "robin", "wing"],
  },
  {
    group: "garden-visitors",
    tags: ["turtle", "frog", "snail", "gecko", "lizard", "bee", "butterfly", "ladybug", "hedgehog", "insect", "garden"],
  },
  {
    group: "pets",
    tags: ["cat", "kitten", "dog", "puppy", "rabbit", "bunny", "hamster", "pet", "goldfish"],
  },
  {
    group: "wildlife",
    tags: ["fox", "deer", "panda", "bear", "bat", "horse", "wolf", "squirrel", "raccoon", "wildlife", "forest"],
  },
];

export interface AnimalGroupResult<T> extends AnimalGroupMeta {
  drawings: T[];
}

export interface BuildAnimalGroupsOutput<T> {
  /** Only non-empty groups so the page never renders a blank H2 section. */
  groups: AnimalGroupResult<T>[];
  unassigned: T[];
  coverage: {
    totalAnimals: number;
    groupCount: number;
  };
}

function classifyAnimal(
  drawing: Pick<PublicDrawingCard, "id" | "tags">,
): AnimalGroupId | null {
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
 * Groups `animals` drawings deterministically into the five editorial groups
 * with zero duplicate IDs across sibling groups and zero empty H2s.
 */
export function buildAnimalGroups<
  T extends Pick<PublicDrawingCard, "id" | "category" | "tags">,
>(drawings: readonly T[]): BuildAnimalGroupsOutput<T> {
  const buckets = new Map<AnimalGroupId, T[]>();
  for (const def of ANIMAL_GROUP_DEFS) {
    buckets.set(def.id, []);
  }
  const unassigned: T[] = [];
  const seen = new Set<string>();

  for (const drawing of drawings) {
    if (drawing.category !== "animals") continue;
    if (seen.has(drawing.id)) continue;
    seen.add(drawing.id);

    const groupId = classifyAnimal(drawing);
    if (groupId) {
      buckets.get(groupId)!.push(drawing);
    } else {
      unassigned.push(drawing);
    }
  }

  const groups: AnimalGroupResult<T>[] = ANIMAL_GROUP_DEFS.map((def) => ({
    ...def,
    drawings: buckets.get(def.id) ?? [],
  })).filter((g) => g.drawings.length > 0);

  return {
    groups,
    unassigned,
    coverage: {
      totalAnimals: seen.size,
      groupCount: groups.length,
    },
  };
}
