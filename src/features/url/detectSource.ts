export type SourceType =
  | "subito"
  | "autoscout"
  | "camperonline"
  | "marketplace"
  | "unknown";

export function detectSource(url: string): SourceType {
  const value = url.toLowerCase();

  if (value.includes("subito.it")) return "subito";

  if (value.includes("autoscout24")) return "autoscout";

  if (value.includes("camperonline")) return "camperonline";

  if (
    value.includes("facebook.com") ||
    value.includes("fb.com")
  )
    return "marketplace";

  return "unknown";
}