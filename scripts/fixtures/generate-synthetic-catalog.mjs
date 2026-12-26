const CATEGORIES = ["animals", "food", "nature", "objects", "fantasy", "space"];
const DIFFICULTIES = ["easy", "medium", "hard"];
const STYLES = ["doodle", "line-art", "colored-pencil", "sketch", "shaded"];
const MOODS = ["calm", "playful", "cozy", "curious", "adventurous"];
const COLLECTIONS = [
  "easy-things-to-draw",
  "cute-things-to-draw",
  "cool-things-to-draw",
  "things-to-draw-when-bored",
  "fun-things-to-draw",
];

/**
 * Generates synthetic schema-valid catalog fixtures strictly off the public
 * path for scale testing (120 and 600 records).
 */
export function generateSyntheticCatalog(count) {
  if (!Number.isInteger(count) || count <= 0) {
    throw new Error("count must be a positive integer");
  }

  const records = [];
  for (let i = 0; i < count; i += 1) {
    const n = i + 1;
    const category = CATEGORIES[i % CATEGORIES.length];
    const difficulty = DIFFICULTIES[i % DIFFICULTIES.length];
    const id = `synth-${category}-${String(n).padStart(4, "0")}`;
    const nextId = `synth-${CATEGORIES[(i + 1) % CATEGORIES.length]}-${String(((i + 1) % count) + 1).padStart(4, "0")}`;
    const isPublished = i % 5 !== 0; // ~80% published across all 6 categories (coprime to 6)
    const hasArt = isPublished || i % 2 === 0;
    const styleA = STYLES[i % STYLES.length];
    const styleB = STYLES[(i + 2) % STYLES.length];
    const assignedCollections = [
      COLLECTIONS[i % COLLECTIONS.length],
      COLLECTIONS[(i + 1) % COLLECTIONS.length],
    ];
    if (i % 5 === 0) assignedCollections.push(COLLECTIONS[(i + 2) % COLLECTIONS.length]);

    records.push({
      id,
      slug: id,
      title: `Synthetic ${category} item ${n}`,
      shortTitle: `Synth ${n}`,
      description: `Synthetic scale-test drawing record number ${n} in ${category}.`,
      category,
      collections: Array.from(new Set(assignedCollections)),
      difficulty,
      estimatedMinutes: 3 + (i % 15),
      styles: styleA === styleB ? [styleA] : [styleA, styleB],
      moods: [MOODS[i % MOODS.length]],
      tags: [category, difficulty, `item-${n}`],
      aliases: [`synthetic alias ${n}`],
      startingShapes: ["circle", "oval"],
      image: {
        src: `/images/drawings/${category}/${id}.webp`,
        alt: `Synthetic sketchbook reference ${n} for scale testing`,
        width: 1200,
        height: 1200,
      },
      outlineImage: null,
      startingTip: `Start synthetic sketch ${n} with a light guide circle.`,
      instructions: [
        {
          step: 1,
          title: "Outline base",
          description: `Draw the basic silhouette for synthetic item ${n}.`,
          image: null,
        },
        {
          step: 2,
          title: "Add accents",
          description: `Finish detail lines for synthetic item ${n}.`,
          image: null,
        },
      ],
      variations: [`Try a larger scale version of item ${n}.`],
      challenge: `Draw synthetic item ${n} using three clean shapes.`,
      relatedDrawingIds: nextId === id ? [] : [nextId],
      guideSlug: null,
      featured: i % 10 === 0,
      editorialOrder: n,
      status: isPublished ? "published" : "draft",
      review: {
        illustrationApproved: hasArt,
        instructionsApproved: isPublished,
        difficultyVerified: isPublished,
        timeVerified: isPublished,
      },
      assetSource: {
        method: "digital-original",
        styleVersion: "synthetic-scale-v1",
      },
    });
  }

  return records;
}
