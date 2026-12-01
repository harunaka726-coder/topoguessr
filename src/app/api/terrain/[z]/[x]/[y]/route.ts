import { NextRequest, NextResponse } from "next/server";

const UPSTREAM =
  "https://s3.amazonaws.com/elevation-tiles-prod/terrarium";

type RouteContext = { params: Promise<{ z: string; x: string; y: string }> };

/**
 * Proxy AWS Open Data Terrarium elevation tiles to avoid browser CORS limits.
 * Tile formula (client-side): (R * 256 + G + B / 256) - 32768
 */
export async function GET(_req: NextRequest, context: RouteContext) {
  const { z, x, y } = await context.params;

  if (![z, x, y].every((v) => /^\d+$/.test(v))) {
    return NextResponse.json({ error: "Invalid tile coords" }, { status: 400 });
  }

  const zoom = Number(z);
  if (zoom < 0 || zoom > 15) {
    return NextResponse.json({ error: "Zoom out of range" }, { status: 400 });
  }

  const url = `${UPSTREAM}/${z}/${x}/${y}.png`;

  try {
    const upstream = await fetch(url, {
      headers: { Accept: "image/png" },
      next: { revalidate: 60 * 60 * 24 * 7 },
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: `Upstream ${upstream.status}` },
        { status: upstream.status }
      );
    }

    const buffer = await upstream.arrayBuffer();
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=604800, immutable",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Proxy failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
