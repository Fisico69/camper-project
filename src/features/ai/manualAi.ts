import type { CamperAnalysis } from "@/features/parser/parser";

export function buildAiPrompt(text: string): string {
  return `
Analizza il seguente annuncio di camper usato.

Restituisci ESCLUSIVAMENTE un JSON valido, senza markdown, commenti o spiegazioni.

Usa esattamente questa struttura:

{
  "brand": null,
  "model": null,
  "year": null,
  "price": null,
  "kilometers": null,
  "euroClass": null,
  "powerCv": null,
  "lengthMeters": null,
  "travelSeats": null,
  "beds": null,
  "accessories": []
}

Regole:
- Non inventare informazioni.
- Usa null quando un dato non è presente.
- price e kilometers devono essere numeri interi.
- lengthMeters deve essere espresso in metri, per esempio 7.1.
- accessories deve contenere solo accessori realmente dichiarati.
- Distingui i posti viaggio dai posti letto.
- Non confondere l'anno delle gomme o della manutenzione con l'anno di immatricolazione.
- Non includere testo fuori dal JSON.

ANNUNCIO:

${text}
`.trim();
}

export function parseAiJson(value: string): CamperAnalysis {
  const cleaned = value
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned) as Record<string, unknown>;

  return {
    brand: toOptionalString(parsed.brand),
    model: toOptionalString(parsed.model),
    year: toOptionalNumber(parsed.year),
    price: toOptionalNumber(parsed.price),
    kilometers: toOptionalNumber(parsed.kilometers),
    euroClass: toOptionalString(parsed.euroClass),
    powerCv: toOptionalNumber(parsed.powerCv),
    lengthMeters: toOptionalNumber(parsed.lengthMeters),
    travelSeats: toOptionalNumber(parsed.travelSeats),
    beds: toOptionalNumber(parsed.beds),
    accessories: Array.isArray(parsed.accessories)
      ? parsed.accessories
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim())
          .filter(Boolean)
      : [],
  };
}

function toOptionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim()
    ? value.trim()
    : undefined;
}

function toOptionalNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value
      .replace(/\./g, "")
      .replace(",", ".")
      .replace(/[^\d.]/g, "");

    const number = Number(normalized);

    return Number.isFinite(number) ? number : undefined;
  }

  return undefined;
}