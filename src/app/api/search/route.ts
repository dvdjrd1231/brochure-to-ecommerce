import { NextResponse } from "next/server";
import { searchProducts } from "@/lib/queries";

// Server-side search endpoint (case-insensitive partial match). The storefront
// filters instantly client-side, but this powers larger catalogues or external
// callers. Example: /api/search?q=head
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? "";
  const results = await searchProducts(q);
  return NextResponse.json({ query: q, count: results.length, results });
}
