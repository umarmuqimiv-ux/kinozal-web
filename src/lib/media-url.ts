export function publicMediaUrl(baseUrl: string, key: string) {
  return `${baseUrl.replace(/\/$/, "")}/${encodeURIComponent(key).replace(/%2F/g, "/")}`;
}
