export function normalizeSearch(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[’'`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function matchesSearch(
  query: string,
  values: Array<string | null | undefined>,
) {
  const normalizedQuery = normalizeSearch(query);
  if (!normalizedQuery) return false;
  return values.some((value) =>
    normalizeSearch(value ?? "").includes(normalizedQuery),
  );
}
