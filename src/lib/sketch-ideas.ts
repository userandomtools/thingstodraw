import animalsIdeasRaw from "@/data/ideas/animals.json";
import fantasyIdeasRaw from "@/data/ideas/fantasy.json";
import foodIdeasRaw from "@/data/ideas/food.json";
import natureIdeasRaw from "@/data/ideas/nature.json";
import objectsIdeasRaw from "@/data/ideas/objects.json";
import spaceIdeasRaw from "@/data/ideas/space.json";
import {
  sketchIdeaListSchema,
  type SketchIdea,
} from "@/schemas/sketch-idea.schema";
import type { CategoryId } from "@/types/content";

const IDEAS_BY_CATEGORY_RAW: Record<CategoryId, unknown> = {
  animals: animalsIdeasRaw,
  objects: objectsIdeasRaw,
  nature: natureIdeasRaw,
  food: foodIdeasRaw,
  space: spaceIdeasRaw,
  fantasy: fantasyIdeasRaw,
};

function loadValidatedIdeas(): Readonly<Record<CategoryId, readonly SketchIdea[]>> {
  const seenIds = new Set<string>();
  const result = {} as Record<CategoryId, readonly SketchIdea[]>;

  for (const [category, raw] of Object.entries(IDEAS_BY_CATEGORY_RAW) as [
    CategoryId,
    unknown,
  ][]) {
    const parsed = sketchIdeaListSchema.parse(raw);
    for (const idea of parsed) {
      if (idea.category !== category) {
        throw new Error(
          `Sketch idea "${idea.id}" has category "${idea.category}" inside ideas/${category}.json`,
        );
      }
      if (seenIds.has(idea.id)) {
        throw new Error(`Duplicate sketch idea id "${idea.id}"`);
      }
      seenIds.add(idea.id);
    }
    result[category] = parsed;
  }

  return result;
}

const ALL_IDEAS_BY_CATEGORY = loadValidatedIdeas();

export function getSketchIdeasByCategory(
  categoryId: CategoryId,
): readonly SketchIdea[] {
  return ALL_IDEAS_BY_CATEGORY[categoryId] ?? [];
}

export function getSketchIdeaCountsByCategory(): Record<CategoryId, number> {
  return {
    animals: ALL_IDEAS_BY_CATEGORY.animals.length,
    objects: ALL_IDEAS_BY_CATEGORY.objects.length,
    nature: ALL_IDEAS_BY_CATEGORY.nature.length,
    food: ALL_IDEAS_BY_CATEGORY.food.length,
    space: ALL_IDEAS_BY_CATEGORY.space.length,
    fantasy: ALL_IDEAS_BY_CATEGORY.fantasy.length,
  };
}

export function getAllSketchIdeas(): SketchIdea[] {
  return Object.values(ALL_IDEAS_BY_CATEGORY).flat();
}

export function getAllSketchIdeasByCategory(): Readonly<
  Record<CategoryId, readonly SketchIdea[]>
> {
  return ALL_IDEAS_BY_CATEGORY;
}
