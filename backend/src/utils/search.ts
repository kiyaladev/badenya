const accents: Record<string, string> = {
  a: "[aàâäáãå]",
  c: "[cç]",
  e: "[eéèêë]",
  i: "[iîïíì]",
  n: "[nñ]",
  o: "[oôöòóõ]",
  u: "[uùûüú]",
  y: "[yÿý]",
};

/** Literal search, accent-insensitive for common French names. */
export function searchPattern(raw: string): string {
  return raw
    .trim()
    .slice(0, 100)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/[aceinouy]/gi, (letter) => accents[letter.toLowerCase()]);
}
