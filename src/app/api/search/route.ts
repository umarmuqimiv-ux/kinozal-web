import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { errorResponse, okResponse } from "@/lib/api";
import { matchesSearch } from "@/lib/search";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (!query) return okResponse({ results: [] });
  if (query.length > 100) return errorResponse("Qidiruv so'rov juda uzun");

  const [movies, series, collections] = await Promise.all([
    db.movie.findMany({
      take: 300,
      select: { id: true, title: true, originalTitle: true, aliases: true, posterKey: true, year: true },
    }),
    db.series.findMany({
      take: 300,
      select: { id: true, title: true, originalTitle: true, aliases: true, posterKey: true, year: true },
    }),
    db.collection.findMany({
      take: 100,
      select: { id: true, name: true, coverKey: true },
    }),
  ]);

  const results = [
    ...movies
      .filter((item) =>
        matchesSearch(query, [item.title, item.originalTitle, item.aliases]),
      )
      .map((item) => ({
        id: item.id,
        type: "movie" as const,
        title: item.title,
        posterKey: item.posterKey,
        year: item.year,
        href: `/watch/movie/${item.id}`,
      })),
    ...series
      .filter((item) =>
        matchesSearch(query, [item.title, item.originalTitle, item.aliases]),
      )
      .map((item) => ({
        id: item.id,
        type: "series" as const,
        title: item.title,
        posterKey: item.posterKey,
        year: item.year,
        href: `/series/${item.id}`,
      })),
    ...collections
      .filter((item) => matchesSearch(query, [item.name]))
      .map((item) => ({
        id: item.id,
        type: "collection" as const,
        title: item.name,
        posterKey: item.coverKey,
        year: null,
        href: `/collections/${item.id}`,
      })),
  ];
  return okResponse({ results: results.slice(0, 20) });
}
