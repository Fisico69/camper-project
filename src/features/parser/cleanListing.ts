export function cleanListing(text: string): string {
  const normalized = text
    .replace(/\r/g, "")
    .replace(/\u00a0/g, " ")
    .trim();

  const lines = normalized
    .split("\n")
    .map((line) => line.trim());

  const title =
    lines.find(
      (line) =>
        line &&
        line.toLowerCase() !== "chiudi" &&
        !line.startsWith("[") &&
        !line.startsWith("#"),
    ) ?? "";

  const prices = [
    ...normalized.matchAll(
      /(\d{1,3}(?:[.\s]\d{3})+|\d{4,6})\s*€/g,
    ),
  ]
    .map((match) =>
      Number(match[1].replace(/[.\s]/g, "")),
    )
    .filter((value) => value >= 1000);

  const price =
    prices.length > 0
      ? Math.max(...prices)
      : undefined;

  const descriptionIndex = normalized.search(
    /(?:^|\n)[#\[\s]*Descrizione\b/i,
  );

  let usefulText =
    descriptionIndex >= 0
      ? normalized.slice(descriptionIndex)
      : normalized;

  usefulText = usefulText.replace(
    /Scopri il prestito[\s\S]*?(?=##?\s*Dati Principali|Dati Principali)/i,
    "",
  );

  const endMarkers = [
    /\n\[[A-Z]\]\(https:\/\/www\.subito\.it\/utente/i,
    /\nUltimo accesso:/i,
    /\nContatta\b/i,
    /\nCondividi\b/i,
    /\nRicerche consigliate\b/i,
    /\nTutte le categorie\b/i,
  ];

  for (const marker of endMarkers) {
    const match = usefulText.search(marker);

    if (match > 0) {
      usefulText = usefulText.slice(0, match);
    }
  }

  usefulText = usefulText
    .replace(/!\[[^\]]*]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)]\([^)]*\)/g, "$1")
    .replace(/^#+\s*/gm, "")
    .replace(/^\* \* \*$/gm, "")
    .replace(/^Chiudi$/gim, "")
    .replace(/^Descrizione$/gim, "")
    .replace(/\\\*/g, "-")
    .replace(/^- ([^-])/gm, "- $1")
    .replace(/Condizioni del veicolo\s*/gi, "Condizioni: ")
    .replace(/Tipologia caravan\s*/gi, "Tipologia: ")
    .replace(/Iva esposta\s*/gi, "IVA esposta: ")
    .replace(/Km\s*(\d[\d.]*)\s*Km/gi, "Chilometri: $1 km")
    .replace(
      /Immatricolazione\s*(\d{2}\/\d{4})/gi,
      "Immatricolazione: $1",
    )
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const header = [
    title,
    price
      ? `Prezzo: ${price.toLocaleString("it-IT")} €`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  return `${header}\n\n${usefulText}`.trim();
}
