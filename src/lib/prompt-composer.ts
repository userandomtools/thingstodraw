import type {
  PromptConstraint,
  PromptSetting,
  PromptSubject,
  PromptVocabulary,
} from "@/schemas/prompt-composer.schema";

export interface PromptLocks {
  subject: boolean;
  setting: boolean;
  constraint: boolean;
}

export interface PromptSelection {
  subjectId: string;
  settingId: string;
  constraintId: string;
}

export interface PromptComposerState {
  selection: PromptSelection;
  locks: PromptLocks;
  rollCount: number;
}

export type RollComposerResult =
  | { status: "ok"; state: PromptComposerState; promptText: string; eligibleCount: number }
  | { status: "no-match"; state: PromptComposerState; promptText: string; eligibleCount: 0 };

function sharesTag(a: readonly string[], b: readonly string[]): boolean {
  if (a.length === 0 || b.length === 0) return false;
  const setA = new Set(a);
  return b.some((tag) => setA.has(tag));
}

function conflicts(
  aCompat: readonly string[],
  aExcluded: readonly string[],
  bCompat: readonly string[],
  bExcluded: readonly string[],
): boolean {
  if (aExcluded.length > 0 && sharesTag(aExcluded, bCompat)) return true;
  if (bExcluded.length > 0 && sharesTag(bExcluded, aCompat)) return true;
  return false;
}

/**
 * Verifies mutual tag compatibility and zero exclusion conflicts across all
 * three parts of a composed scene prompt.
 */
export function isCompatibleCombination(
  subject: PromptSubject,
  setting: PromptSetting,
  constraint: PromptConstraint,
): boolean {
  if (
    !sharesTag(subject.compatibleTags, setting.compatibleTags) ||
    conflicts(
      subject.compatibleTags,
      subject.excludedTags,
      setting.compatibleTags,
      setting.excludedTags,
    )
  ) {
    return false;
  }

  if (
    !sharesTag(subject.compatibleTags, constraint.compatibleTags) ||
    (constraint.excludedTags.length > 0 &&
      sharesTag(constraint.excludedTags, subject.compatibleTags))
  ) {
    return false;
  }

  if (
    !sharesTag(setting.compatibleTags, constraint.compatibleTags) ||
    (constraint.excludedTags.length > 0 &&
      sharesTag(constraint.excludedTags, setting.compatibleTags))
  ) {
    return false;
  }

  return true;
}

export function composePromptText(
  subject: PromptSubject,
  setting: PromptSetting,
  constraint: PromptConstraint,
): string {
  const base = `${subject.label.trim()} ${subject.action.trim()} ${setting.label.trim()}.`;
  const twist = constraint.label.trim();
  const ending = /[.!?]$/.test(twist) ? twist : `${twist}.`;
  return `${base} ${ending}`;
}

export function createInitialComposerState(
  vocab: PromptVocabulary,
): PromptComposerState {
  return {
    selection: { ...vocab.defaultSelection },
    locks: {
      subject: false,
      setting: false,
      constraint: false,
    },
    rollCount: 0,
  };
}

export function resolveSelectionParts(
  vocab: PromptVocabulary,
  selection: PromptSelection,
): {
  subject: PromptSubject;
  setting: PromptSetting;
  constraint: PromptConstraint;
} {
  const subject =
    vocab.subjects.find((s) => s.subjectId === selection.subjectId) ??
    vocab.subjects[0];
  const setting =
    vocab.settings.find((s) => s.id === selection.settingId) ??
    vocab.settings[0];
  const constraint =
    vocab.constraints.find((c) => c.id === selection.constraintId) ??
    vocab.constraints[0];
  return { subject, setting, constraint };
}

export function selectionKey(sel: PromptSelection): string {
  return `${sel.subjectId}|${sel.settingId}|${sel.constraintId}`;
}

/**
 * Enumerates every valid `(subject, setting, constraint)` combination honoring
 * currently locked slots.
 */
export function getEligibleCombinations(
  vocab: PromptVocabulary,
  current: PromptSelection,
  locks: PromptLocks,
): PromptSelection[] {
  const subjects = locks.subject
    ? vocab.subjects.filter((s) => s.subjectId === current.subjectId)
    : vocab.subjects;
  const settings = locks.setting
    ? vocab.settings.filter((s) => s.id === current.settingId)
    : vocab.settings;
  const constraints = locks.constraint
    ? vocab.constraints.filter((c) => c.id === current.constraintId)
    : vocab.constraints;

  const eligible: PromptSelection[] = [];
  for (const subject of subjects) {
    for (const setting of settings) {
      for (const constraint of constraints) {
        if (isCompatibleCombination(subject, setting, constraint)) {
          eligible.push({
            subjectId: subject.subjectId,
            settingId: setting.id,
            constraintId: constraint.id,
          });
        }
      }
    }
  }
  return eligible;
}

/**
 * Re-rolls only unlocked parts from the compatible pool. Avoids repeating the
 * current triple when alternatives exist, and never silently breaks a lock.
 */
export function rollPromptComposer(
  state: PromptComposerState,
  vocab: PromptVocabulary,
  rng: () => number = Math.random,
): RollComposerResult {
  const eligible = getEligibleCombinations(vocab, state.selection, state.locks);
  const currentParts = resolveSelectionParts(vocab, state.selection);
  const currentPrompt = composePromptText(
    currentParts.subject,
    currentParts.setting,
    currentParts.constraint,
  );

  if (eligible.length === 0) {
    return {
      status: "no-match",
      state,
      promptText: currentPrompt,
      eligibleCount: 0,
    };
  }

  const currentKey = selectionKey(state.selection);
  const candidates =
    eligible.length > 1
      ? eligible.filter((item) => selectionKey(item) !== currentKey)
      : eligible;
  const pickIndex = Math.min(
    candidates.length - 1,
    Math.max(0, Math.floor(rng() * candidates.length)),
  );
  const nextSelection = candidates[pickIndex];
  const nextParts = resolveSelectionParts(vocab, nextSelection);
  const nextState: PromptComposerState = {
    selection: nextSelection,
    locks: { ...state.locks },
    rollCount: state.rollCount + 1,
  };

  return {
    status: "ok",
    state: nextState,
    promptText: composePromptText(
      nextParts.subject,
      nextParts.setting,
      nextParts.constraint,
    ),
    eligibleCount: eligible.length,
  };
}
