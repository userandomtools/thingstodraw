import { z } from "zod";

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const nonEmptyText = (label: string) =>
  z.string().trim().min(1, `${label} must not be empty`);

export const slugSchema = z
  .string()
  .trim()
  .min(1, "Slug must not be empty")
  .regex(SLUG_REGEX, "Expected lowercase kebab-case slug");

export const categoryIdSchema = z.enum([
  "animals",
  "food",
  "nature",
  "objects",
  "fantasy",
  "space",
]);

export const difficultySchema = z.enum(["easy", "medium", "hard"]);

export const drawingStyleSchema = z.enum([
  "doodle",
  "line-art",
  "colored-pencil",
  "sketch",
  "shaded",
]);

export const drawingMoodSchema = z.enum([
  "calm",
  "playful",
  "cozy",
  "curious",
  "adventurous",
]);

export const contentStatusSchema = z.enum([
  "draft",
  "reviewed",
  "published",
]);

export const assetMethodSchema = z.enum([
  "hand-drawn",
  "digital-original",
  "ai-assisted",
]);

export const drawingImageSchema = z
  .object({
    src: z
      .string()
      .trim()
      .min(1, "Image src must not be empty")
      .refine(
        (value) =>
          value.startsWith("/images/") &&
          !value.includes("..") &&
          !value.includes("\\") &&
          !value.includes("?") &&
          !value.includes("#"),
        {
          message:
            "Image src must be a clean /images/ path without traversal or query strings",
        },
      ),
    alt: nonEmptyText("Image alt text"),
    width: z.number().int().positive("Image width must be a positive integer"),
    height: z
      .number()
      .int()
      .positive("Image height must be a positive integer"),
  })
  .strict();

export const drawingInstructionSchema = z
  .object({
    step: z.number().int().positive(),
    title: nonEmptyText("Instruction title"),
    description: nonEmptyText("Instruction description"),
    image: drawingImageSchema.nullable(),
  })
  .strict();

export const drawingReviewSchema = z
  .object({
    illustrationApproved: z.boolean(),
    instructionsApproved: z.boolean(),
    difficultyVerified: z.boolean(),
    timeVerified: z.boolean(),
  })
  .strict();

export const drawingAssetSourceSchema = z
  .object({
    method: assetMethodSchema,
    styleVersion: nonEmptyText("Asset styleVersion"),
  })
  .strict();

export const drawingSchema = z
  .object({
    id: slugSchema,
    slug: slugSchema,
    title: nonEmptyText("Title"),
    shortTitle: nonEmptyText("Short title"),
    description: nonEmptyText("Description"),
    category: categoryIdSchema,
    collections: z.array(slugSchema),
    difficulty: difficultySchema,
    estimatedMinutes: z
      .number()
      .int()
      .positive("estimatedMinutes must be positive")
      .max(180),
    styles: z.array(drawingStyleSchema).min(1, "At least one style is required"),
    moods: z.array(drawingMoodSchema).min(1, "At least one mood is required"),
    tags: z.array(slugSchema).min(1, "At least one tag is required"),
    aliases: z.array(nonEmptyText("Alias")),
    startingShapes: z
      .array(slugSchema)
      .min(1, "At least one starting shape is required"),
    image: drawingImageSchema,
    outlineImage: drawingImageSchema.nullable(),
    startingTip: nonEmptyText("Starting tip"),
    instructions: z
      .array(drawingInstructionSchema)
      .min(1, "At least one instruction step is required"),
    variations: z.array(nonEmptyText("Variation")),
    challenge: nonEmptyText("Challenge"),
    relatedDrawingIds: z.array(slugSchema),
    guideSlug: slugSchema.nullable(),
    featured: z.boolean(),
    editorialOrder: z.number().int().positive(),
    status: contentStatusSchema,
    review: drawingReviewSchema,
    assetSource: drawingAssetSourceSchema,
  })
  .strict()
  .superRefine((drawing, ctx) => {
    drawing.instructions.forEach((instruction, index) => {
      const expectedStep = index + 1;
      if (instruction.step !== expectedStep) {
        ctx.addIssue({
          code: "custom",
          path: ["instructions", index, "step"],
          message: `Instruction step must be ${expectedStep}, got ${instruction.step}`,
        });
      }
    });

    if (drawing.relatedDrawingIds.includes(drawing.id)) {
      ctx.addIssue({
        code: "custom",
        path: ["relatedDrawingIds"],
        message: `Drawing "${drawing.id}" cannot list itself in relatedDrawingIds`,
      });
    }

    if (new Set(drawing.collections).size !== drawing.collections.length) {
      ctx.addIssue({
        code: "custom",
        path: ["collections"],
        message: `Drawing "${drawing.id}" contains duplicate collection ids`,
      });
    }

    if (new Set(drawing.styles).size !== drawing.styles.length) {
      ctx.addIssue({
        code: "custom",
        path: ["styles"],
        message: `Drawing "${drawing.id}" contains duplicate styles`,
      });
    }

    if (new Set(drawing.moods).size !== drawing.moods.length) {
      ctx.addIssue({
        code: "custom",
        path: ["moods"],
        message: `Drawing "${drawing.id}" contains duplicate moods`,
      });
    }

    if (new Set(drawing.tags).size !== drawing.tags.length) {
      ctx.addIssue({
        code: "custom",
        path: ["tags"],
        message: `Drawing "${drawing.id}" contains duplicate tags`,
      });
    }

    if (
      new Set(drawing.startingShapes).size !== drawing.startingShapes.length
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["startingShapes"],
        message: `Drawing "${drawing.id}" contains duplicate startingShapes`,
      });
    }

    if (
      new Set(drawing.relatedDrawingIds).size !==
      drawing.relatedDrawingIds.length
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["relatedDrawingIds"],
        message: `Drawing "${drawing.id}" contains duplicate relatedDrawingIds`,
      });
    }

    if (drawing.status === "published") {
      const {
        illustrationApproved,
        instructionsApproved,
        difficultyVerified,
        timeVerified,
      } = drawing.review;
      const missing: string[] = [];
      if (!illustrationApproved) missing.push("illustrationApproved");
      if (!instructionsApproved) missing.push("instructionsApproved");
      if (!difficultyVerified) missing.push("difficultyVerified");
      if (!timeVerified) missing.push("timeVerified");

      if (missing.length > 0) {
        ctx.addIssue({
          code: "custom",
          path: ["review"],
          message: `Drawing "${drawing.id}" cannot be published without required review approvals: ${missing.join(", ")}`,
        });
      }
    }
  });

export const drawingListSchema = z.array(drawingSchema);

export type DrawingInput = z.input<typeof drawingSchema>;
export type Drawing = z.output<typeof drawingSchema>;
export type DrawingImage = z.output<typeof drawingImageSchema>;
export type DrawingInstruction = z.output<typeof drawingInstructionSchema>;
export type DrawingReview = z.output<typeof drawingReviewSchema>;
export type DrawingAssetSource = z.output<typeof drawingAssetSourceSchema>;
export type CategoryId = z.output<typeof categoryIdSchema>;
export type Difficulty = z.output<typeof difficultySchema>;
export type DrawingStyle = z.output<typeof drawingStyleSchema>;
export type DrawingMood = z.output<typeof drawingMoodSchema>;
export type ContentStatus = z.output<typeof contentStatusSchema>;
