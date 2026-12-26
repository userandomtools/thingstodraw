export interface FunGame {
  id: string;
  mode: "solo" | "two-player";
  participants: string;
  title: string;
  rules: string;
  stoppingPoint: string;
  workedResult: string;
}

/**
 * Six distinct playable sketchbook games (3 solo, 3 two-player swaps), each
 * with explicit rules, participant count, stopping point, and worked result.
 * Kept separate from the quick solo time-based prompts on `/things-to-draw-when-bored`.
 */
export const FUN_GAMES: readonly FunGame[] = [
  {
    id: "cloud-pet-roulette",
    mode: "solo",
    participants: "1 player",
    title: "Cloud Pet Formula",
    rules: "Pick one body shape (plump pear, puffy cloud, or wide oval), one extra feature (stubby wings, mushroom cap, or curled tail), and one tiny prop (teacup, pencil, or orbiting star). Draw all three together as one character.",
    stoppingPoint: "Stop as soon as you add two eyes and one short line showing what the pet is doing with its prop.",
    workedResult: "A fluffy cloud-shaped creature with stubby dragon wings holding a tiny daisy teacup.",
  },
  {
    id: "object-personality-upgrade",
    mode: "solo",
    participants: "1 player",
    title: "Object With a Mood",
    rules: "Choose one plain desk or kitchen object from the page or nearby. Add eyebrows, a mouth, and two tiny arms that match one clear emotion (sleepy, proud, or surprised).",
    stoppingPoint: "Stop once a viewer can guess the mood without needing a speech bubble.",
    workedResult: "A short yellow pencil leaning sideways with heavy sleepy eyebrows and a tiny yawn.",
  },
  {
    id: "three-dot-doodle",
    mode: "solo",
    participants: "1 player",
    title: "Three-Dot Creature Stretch",
    rules: "Close your eyes and place three random dots on a blank corner. Open your eyes and treat one dot as a nose and the other two as eyes or ear tips, wrapping a silly creature around them.",
    stoppingPoint: "Stop once the outer contour connects smoothly back around all three dots.",
    workedResult: "A lopsided grinning ghost leaning sideways to reach its high upper-right dot.",
  },
  {
    id: "fold-and-pass-creature",
    mode: "two-player",
    participants: "2 players",
    title: "Fold-and-Pass Paper Creature",
    rules: "Fold a sheet into three horizontal bands. Player 1 draws a head and marks two tiny neck notches across the fold, then folds it out of sight. Player 2 continues from the notches to draw the torso and arms. Finish the legs together (or pass back) before unfolding.",
    stoppingPoint: "Stop when all three folded sections connect and you unfold the sheet to reveal the full creature.",
    workedResult: "A round tabby-cat head on a boxy robot-mug torso standing on tiny duck feet.",
  },
  {
    id: "hat-swap-doodles",
    mode: "two-player",
    participants: "2 players",
    title: "Swap Hats Between Two Doodles",
    rules: "Each player sketches a simple character without a hat in the bottom half of their page. Trade sheets and add the most mismatched hat you can invent onto your partner's character.",
    stoppingPoint: "Stop once each traded doodle wears one oversized hat with one small matching detail (a band, spot, or leaf).",
    workedResult: "A happy ghost wearing a giant spotted mushroom cap while a pocket dragon wears a tilted strawberry crown.",
  },
  {
    id: "blind-shape-relay",
    mode: "two-player",
    participants: "2 players",
    title: "Blind Shape Relay",
    rules: "Player 1 silently picks a simple object (like a teacup or paper plane) and describes it using only basic shapes and positions while Player 2 draws without guessing the name aloud.",
    stoppingPoint: "Stop after five short shape instructions and compare the drawing to the original idea.",
    workedResult: "Two slanted triangles meeting at a folded seam that reveals a paper airplane even before the trail is added.",
  },
] as const;

export const ONE_LINE_FUN_CHALLENGES = [
  {
    id: "cat-spiral",
    prompt: "Trace a sleepy cat curled into one continuous spiral.",
    stop: "End on the tucked tip of the tail.",
  },
  {
    id: "teacup-steam",
    prompt: "Draw a teacup, handle, and one steam curl without lifting your pencil.",
    stop: "Finish at the top end of the steam swirl.",
  },
  {
    id: "mushroom-tufts",
    prompt: "Sketch a mushroom cap, stem, and two grass tufts in one unbroken path.",
    stop: "Close back against the left base of the stem.",
  },
] as const;

export const ODD_COMBO_COLUMNS = {
  bodies: ["Plump pear", "Puffy cloud", "Wide oval bean"],
  features: ["Stubby dragon wings", "Oversized mushroom cap", "Curled tabby tail"],
  props: ["Tiny daisy teacup", "Short yellow pencil", "Orbiting yellow star"],
} as const;
