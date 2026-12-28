import { NextResponse } from "next/server";
import { getVisibleCollections } from "@/lib/collections";
import { resolveContentMode } from "@/lib/content-mode";
import { getVisibleDrawings, toPublicDrawingDetail } from "@/lib/drawings";

function cacheHeader(mode: "preview" | "public"): string {
  return mode === "public"
    ? "public, max-age=86400, stale-while-revalidate=604800"
    : "private, no-store";
}

/**
 * Read-only JSON endpoint returning one mode-eligible `PublicDrawingDetail`.
 * Never exposes draft/unapproved records in public mode and always sends
 * `X-Robots-Tag: noindex, nofollow`.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const mode = resolveContentMode();
  const visibleDrawings = getVisibleDrawings(mode);
  const drawing = visibleDrawings.find((item) => item.id === id);

  if (!drawing) {
    return NextResponse.json(
      { error: "Drawing not found" },
      {
        status: 404,
        headers: {
          "X-Robots-Tag": "noindex, nofollow",
          "Cache-Control": "no-store",
        },
      },
    );
  }

  const visibleDrawingIds = new Set(visibleDrawings.map((d) => d.id));
  const visibleCollectionIds = new Set(
    getVisibleCollections(mode).map((c) => c.id),
  );

  return NextResponse.json(
    toPublicDrawingDetail(drawing, {
      visibleDrawingIds,
      visibleCollectionIds,
    }),
    {
      headers: {
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": cacheHeader(mode),
      },
    },
  );
}
