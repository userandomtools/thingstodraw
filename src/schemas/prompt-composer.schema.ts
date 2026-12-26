import { z } from "zod";
import { slugSchema } from "./drawing.schema";

export const promptSubjectSchema = z
  .object({
    subjectId: slugSchema,
    label: z.string().trim().min(1),
    action: z.string().trim().min(1),
    compatibleTags: z.array(slugSchema).min(1),
    excludedTags: z.array(slugSchema),
    exampleId: slugSchema.nullable(),
  })
  .strict();

export const promptSettingSchema = z
  .object({
    id: slugSchema,
    label: z.string().trim().min(1),
    compatibleTags: z.array(slugSchema).min(1),
    excludedTags: z.array(slugSchema),
  })
  .strict();

export const promptConstraintSchema = z
  .object({
    id: slugSchema,
    label: z.string().trim().min(1),
    compatibleTags: z.array(slugSchema).min(1),
    excludedTags: z.array(slugSchema),
  })
  .strict();

export const staticPromptGroupSchema = z.enum(["story", "observation", "shape"]);

export const staticPromptSchema = z
  .object({
    id: slugSchema,
    group: staticPromptGroupSchema,
    title: z.string().trim().min(1),
    prompt: z.string().trim().min(1),
    startingHint: z.string().trim().min(1),
    exampleId: slugSchema.nullable(),
  })
  .strict();

export const promptVocabularySchema = z
  .object({
    schemaVersion: z.literal(1),
    defaultSelection: z
      .object({
        subjectId: slugSchema,
        settingId: slugSchema,
        constraintId: slugSchema,
      })
      .strict(),
    subjects: z.array(promptSubjectSchema).min(1),
    settings: z.array(promptSettingSchema).min(1),
    constraints: z.array(promptConstraintSchema).min(1),
    staticPrompts: z.array(staticPromptSchema).min(1),
  })
  .strict();

export type PromptSubject = z.output<typeof promptSubjectSchema>;
export type PromptSetting = z.output<typeof promptSettingSchema>;
export type PromptConstraint = z.output<typeof promptConstraintSchema>;
export type StaticPromptGroup = z.output<typeof staticPromptGroupSchema>;
export type StaticPrompt = z.output<typeof staticPromptSchema>;
export type PromptVocabulary = z.output<typeof promptVocabularySchema>;
