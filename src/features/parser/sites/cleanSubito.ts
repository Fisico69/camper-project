export function cleanSubito(text: string): string {
  let result = text;

  const start = result.search(/Descrizione/i);

  if (start > 0) {
    result = result.substring(start);
  }

  result = result
    .replace(/Scopri il prestito[\s\S]*/i, "")
    .replace(/Fin\. Prom[\s\S]*/i, "")
    .replace(/\*+/g, " ")
    .replace(/#+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return result;
}