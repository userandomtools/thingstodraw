import { NextResponse } from "next/server";
import { getVisibleCollections } from "@/lib/collections";
import { resolveContentMode } from "@/lib/content-mode";
import { getVisibleDrawings, toPublicDrawingDetail } from "@/lib/drawings";

const MAX_BATCH_IDS = 40;

function cacheHeader(mode: "preview" | "public"): string {
  return mode === "public"
    ? "public, max-age=86400, stale-while-revalidate=604800"
    : "private, no-store";
}

/**
 * Read-only batch lookup endpoint returning mode-eligible drawing details
 * for Search and Saved Drawings hydration across page boundaries.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawIds = searchParams.get("ids") ?? "";
  const requestedIds = Array.from(
    new Set(
      rawIds
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean),
    ),
  ).slice(0, MAX_BATCH_IDS);

  const mode = resolveContentMode();

  if (requestedIds.length === 0) {
    return NextResponse.json(
      { items: [] },
      {
        headers: {
          "X-Robots-Tag": "noindex, nofollow",
          "Cache-Control": cacheHeader(mode),
        },
      },
    );
  }

  const visibleDrawings = getVisibleDrawings(mode);
  const byId = new Map(visibleDrawings.map((d) => [d.id, d]));
  const visibleDrawingIds = new Set(byId.keys());
  const visibleCollectionIds = new Set(
    getVisibleCollections(mode).map((c) => c.id),
  );

  const items = requestedIds
    .map((id) => byId.get(id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d))
    .map((drawing) =>
      toPublicDrawingDetail(drawing, {
        visibleDrawingIds,
        visibleCollectionIds,
      }),
    );

  return NextResponse.json(
    { items },
    {
      headers: {
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": cacheHeader(mode),
      },
    },
  );
}
