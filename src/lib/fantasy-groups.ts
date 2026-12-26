import type { PublicDrawingCard } from "@/types/content";

export type FantasyGroupId =
  | "friendly-creatures"
  | "magic-objects"
  | "enchanted-buildings"
  | "story-scenes";

export interface FantasyGroupMeta {
  id: FantasyGroupId;
  heading: string;
  description: string;
  tone: "mint" | "yellow" | "lavender" | "coral" | "neutral";
}

export const FANTASY_GROUP_DEFS: readonly FantasyGroupMeta[] = [
  {
    id: "friendly-creatures",
    heading: "Friendly Creatures",
    description: "Pocket dragons, gentle ghosts, sprites, golems, unicorns, and winged companions.",
    tone: "mint",
  },
  {
    id: "magic-objects",
    heading: "Magic Objects",
    description: "Wands, potion bottles, spell books, wizard hats, lanterns, and crystal clusters.",
    tone: "yellow",
  },
  {
    id: "enchanted-buildings",
    heading: "Enchanted Buildings",
    description: "Mushroom cottages, arched fairy doors, and cliffside castles.",
    tone: "coral",
  },
  {
    id: "story-scenes",
    heading: "Story Scenes",
    description: "Floating islands, mermaids on rocks, cloud whales, and rising phoenix silhouettes.",
    tone: "lavender",
  },
] as const;

const EXPLICIT_GROUP_BY_ID: Readonly<Record<string, FantasyGroupId>> = {
  "pocket-dragon": "friendly-creatures",
  "happy-ghost": "friendly-creatures",
  "tiny-slime-creature": "friendly-creatures",
  "cloud-whale": "friendly-creatures",
  "forest-sprite": "friendly-creatures",
  "stone-golem": "friendly-creatures",
  "unicorn-in-motion": "friendly-creatures",
  "star-tipped-wand": "magic-objects",
  "corked-potion-bottle": "magic-objects",
  "winged-heart": "magic-objects",
  "wizard-hat": "magic-objects",
  "floating-spell-book": "magic-objects",
  "crystal-cluster": "magic-objects",
  "fairy-lantern": "magic-objects",
  "mushroom-cottage": "enchanted-buildings",
  "enchanted-door": "enchanted-buildings",
  "castle-on-a-cliff": "enchanted-buildings",
  "floating-island": "story-scenes",
  "mermaid-on-a-rock": "story-scenes",
  "phoenix-rising": "story-scenes",
};

const TAG_TO_GROUP: readonly { group: FantasyGroupId; tags: readonly string[] }[] = [
  {
    group: "enchanted-buildings",
    tags: ["castle", "cottage", "door", "tower", "building", "house", "village"],
  },
  {
    group: "magic-objects",
    tags: ["wand", "potion", "book", "hat", "lantern", "crystal", "gem", "ring", "amulet", "magic-object"],
  },
  {
    group: "story-scenes",
    tags: ["island", "scene", "mermaid", "phoenix", "kingdom", "portal", "sky-scene"],
  },
  {
    group: "friendly-creatures",
    tags: ["dragon", "ghost", "creature", "sprite", "fairy", "golem", "unicorn", "slime", "whale", "monster"],
  },
];

export interface FantasyGroupResult<T> extends FantasyGroupMeta {
  drawings: T[];
}

export interface BuildFantasyGroupsOutput<T> {
  /** Only non-empty groups so the page never renders a blank H2 section. */
  groups: FantasyGroupResult<T>[];
  unassigned: T[];
  coverage: {
    totalFantasy: number;
    groupCount: number;
  };
}

function classifyFantasy(
  drawing: Pick<PublicDrawingCard, "id" | "tags">,
): FantasyGroupId | null {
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
 * Groups `fantasy` drawings deterministically into the four editorial groups
 * with zero duplicate IDs across sibling groups and zero empty H2s.
 */
export function buildFantasyGroups<
  T extends Pick<PublicDrawingCard, "id" | "category" | "tags">,
>(drawings: readonly T[]): BuildFantasyGroupsOutput<T> {
  const buckets = new Map<FantasyGroupId, T[]>();
  for (const def of FANTASY_GROUP_DEFS) {
    buckets.set(def.id, []);
  }
  const unassigned: T[] = [];
  const seen = new Set<string>();

  for (const drawing of drawings) {
    if (drawing.category !== "fantasy") continue;
    if (seen.has(drawing.id)) continue;
    seen.add(drawing.id);

    const groupId = classifyFantasy(drawing);
    if (groupId) {
      buckets.get(groupId)!.push(drawing);
    } else {
      unassigned.push(drawing);
    }
  }

  const groups: FantasyGroupResult<T>[] = FANTASY_GROUP_DEFS.map((def) => ({
    ...def,
    drawings: buckets.get(def.id) ?? [],
  })).filter((g) => g.drawings.length > 0);

  return {
    groups,
    unassigned,
    coverage: {
      totalFantasy: seen.size,
      groupCount: groups.length,
    },
  };
}
