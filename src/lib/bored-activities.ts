import type { DrawingChallenge } from "@/types/content";

export type BoredExerciseGroup =
  | "warm-up"
  | "observed-objects"
  | "imaginary-and-scale";

export type BoredSpaceBand = "margin" | "corner" | "full-page";

export interface BoredExercise {
  id: string;
  group: BoredExerciseGroup;
  groupLabel: string;
  spaceBand: BoredSpaceBand;
  spaceLabel: string;
  title: string;
  firstMark: string;
  finishCondition: string;
  /** Optional catalog drawing ID linked strictly when visible in the active mode. */
  drawingId?: string;
}

const BASE_EXERCISES: readonly BoredExercise[] = [
  {
    id: "ghost-three-moods",
    group: "warm-up",
    groupLabel: "Warm-up",
    spaceBand: "corner",
    spaceLabel: "Half-page corner",
    title: "Give a ghost three moods",
    firstMark: "Draw three matching upside-down U arches side by side.",
    finishCondition: "Stop once each arch has a wavy hem and a different eye/mouth pair (happy, sleepy, surprised).",
    drawingId: "happy-ghost",
  },
  {
    id: "single-line-ghost",
    group: "warm-up",
    groupLabel: "Warm-up",
    spaceBand: "margin",
    spaceLabel: "Notebook margin",
    title: "Single-line ghost contour",
    firstMark: "Place your pencil at the bottom-left edge and keep it touching the paper.",
    finishCondition: "Stop when you close one continuous loop around the dome, arms, and wavy bottom without lifting.",
    drawingId: "happy-ghost",
  },
  {
    id: "looping-paper-airplane",
    group: "warm-up",
    groupLabel: "Warm-up",
    spaceBand: "margin",
    spaceLabel: "Notebook margin",
    title: "Paper airplane flight trail",
    firstMark: "Sketch one slanted narrow triangle pointing up-right.",
    finishCondition: "Stop after adding two wing folds and one curving dashed loop behind the tail.",
    drawingId: "paper-airplane",
  },
  {
    id: "tilted-berry-trio",
    group: "warm-up",
    groupLabel: "Warm-up",
    spaceBand: "corner",
    spaceLabel: "Half-page corner",
    title: "Three tilted strawberries",
    firstMark: "Draw three small heart shapes leaned left, straight, and right.",
    finishCondition: "Stop once each has a leafy crown and five scattered teardrop seeds.",
    drawingId: "smiling-strawberry",
  },
  {
    id: "nearest-mug-contour",
    group: "observed-objects",
    groupLabel: "Nearby object",
    spaceBand: "corner",
    spaceLabel: "Half-page corner",
    title: "Sketch the closest mug or bottle",
    firstMark: "Draw the top opening oval before dropping either side line.",
    finishCondition: "Stop after placing the handle or cap and one short line for the shadow underneath.",
  },
  {
    id: "desk-tool-diagonal",
    group: "observed-objects",
    groupLabel: "Nearby object",
    spaceBand: "margin",
    spaceLabel: "Notebook margin",
    title: "Your favorite pen or pencil",
    firstMark: "Lay down two parallel slanted lines at roughly 45 degrees.",
    finishCondition: "Stop once you add the sharpened tip or clip and three light grain ticks.",
    drawingId: "short-yellow-pencil",
  },
  {
    id: "pocket-item-outline",
    group: "observed-objects",
    groupLabel: "Nearby object",
    spaceBand: "margin",
    spaceLabel: "Notebook margin",
    title: "Keys, headphones, or a sticky note",
    firstMark: "Mark the single widest outer rectangle or circle first.",
    finishCondition: "Stop when one clear hole, fold, or cable curve makes the object recognizable.",
  },
  {
    id: "window-edge-frame",
    group: "observed-objects",
    groupLabel: "Nearby object",
    spaceBand: "corner",
    spaceLabel: "Half-page corner",
    title: "Crop the edge of your window",
    firstMark: "Draw a palm-sized upright rectangle to frame the view.",
    finishCondition: "Stop after blocking in just three shapes visible outside (roofline, cloud, or branch).",
  },
  {
    id: "three-shape-pet",
    group: "imaginary-and-scale",
    groupLabel: "Imaginary & scale",
    spaceBand: "full-page",
    spaceLabel: "Full page",
    title: "Invent a pet from three shapes",
    firstMark: "Overlap one circle, one oval, and one triangle lightly on the page.",
    finishCondition: "Stop once you erase the inside seam and add two dot eyes and a tail curve.",
  },
  {
    id: "teacup-tiny-house",
    group: "imaginary-and-scale",
    groupLabel: "Imaginary & scale",
    spaceBand: "full-page",
    spaceLabel: "Full page",
    title: "Turn a teacup into a tiny house",
    firstMark: "Draw the round cup body and saucer base.",
    finishCondition: "Stop after adding an arched wooden door, two tiny windows, and a curl of chimney steam.",
    drawingId: "daisy-teacup",
  },
  {
    id: "dragon-giant-button",
    group: "imaginary-and-scale",
    groupLabel: "Imaginary & scale",
    spaceBand: "full-page",
    spaceLabel: "Full page",
    title: "Change the scale beside a giant button",
    firstMark: "Sketch a large upright circle with four small stitch holes.",
    finishCondition: "Stop once a tiny curved creature or dragon wraps right beside it to sell the size contrast.",
    drawingId: "pocket-dragon",
  },
  {
    id: "mushroom-woodland-cafe",
    group: "imaginary-and-scale",
    groupLabel: "Imaginary & scale",
    spaceBand: "full-page",
    spaceLabel: "Full page",
    title: "Mushroom woodland cafe",
    firstMark: "Draw a wide red dome cap above a short curving stem.",
    finishCondition: "Stop after carving one tiny counter window and hanging a small sign beneath the cap rim.",
    drawingId: "spotted-mushroom",
  },
];

export interface ResolvedBoredExercises {
  exercises: BoredExercise[];
  totalExercises: number;
  uniqueReferenceCount: number;
  linkedChallengeCount: number;
}

/**
 * Combines solo boredom-busting exercises with validated catalog references
 * while keeping exercise counts distinct from unique drawing reference counts.
 * Collaborative games intentionally live on `/fun-things-to-draw`.
 */
export function buildBoredExercises(
  visibleDrawingIds: ReadonlySet<string>,
  challenges: readonly DrawingChallenge[],
): ResolvedBoredExercises {
  const challengeIds = new Set(
    challenges
      .filter((ch) => visibleDrawingIds.has(ch.drawingId))
      .map((ch) => ch.drawingId),
  );

  const exercises = BASE_EXERCISES.map((ex) => ({
    ...ex,
    drawingId:
      ex.drawingId && visibleDrawingIds.has(ex.drawingId)
        ? ex.drawingId
        : undefined,
  }));

  const uniqueRefs = new Set<string>();
  let linkedChallenges = 0;
  for (const ex of exercises) {
    if (ex.drawingId) {
      uniqueRefs.add(ex.drawingId);
      if (challengeIds.has(ex.drawingId)) linkedChallenges += 1;
    }
  }

  return {
    exercises,
    totalExercises: exercises.length,
    uniqueReferenceCount: uniqueRefs.size,
    linkedChallengeCount: linkedChallenges,
  };
}
