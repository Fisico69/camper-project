export type CamperAnalysis = {
  brand?: string;
  model?: string;
  year?: number;
  price?: number;
  kilometers?: number;
  euroClass?: string;
  powerCv?: number;
  lengthMeters?: number;
  travelSeats?: number;
  beds?: number;
  accessories: string[];
};

const BRANDS = [
  "Elnagh",
  "McLouis",
  "Mobilvetta",
  "Laika",
  "Rimor",
  "Hymer",
  "Challenger",
  "Roller Team",
  "CI",
  "Burstner",
  "Bürstner",
  "Adria",
  "Dethleffs",
  "Knaus",
  "Benimar",
  "Pilote",
  "Arca",
];

const ACCESSORIES: Record<string, string[]> = {
  "Pannello solare": [
    "pannello solare",
    "pannelli solari",
    "fotovoltaico",
  ],
  Inverter: ["inverter"],
  Retrocamera: ["retrocamera", "telecamera posteriore"],
  Tendalino: ["tendalino", "veranda"],
  Portabici: ["portabici", "porta bici"],
  TV: ["televisore", " tv ", "tv satellitare"],
  "Antenna satellitare": ["antenna satellitare", "parabola"],
  "Climatizzatore cellula": [
    "climatizzatore cellula",
    "aria condizionata cellula",
  ],
  "Climatizzatore cabina": [
    "climatizzatore cabina",
    "aria condizionata cabina",
  ],
  Truma: ["truma"],
  Boiler: ["boiler"],
};

function parseInteger(value?: string): number | undefined {
  if (!value) return undefined;

  const normalized = value.replace(/[.\s]/g, "");
  const result = Number(normalized);

  return Number.isFinite(result) ? result : undefined;
}

function parseDecimal(value?: string): number | undefined {
  if (!value) return undefined;

  const result = Number(value.replace(",", "."));
  return Number.isFinite(result) ? result : undefined;
}

export function parseCamperListing(text: string): CamperAnalysis {
  const cleanText = text.replace(/\s+/g, " ").trim();
  const lowerText = ` ${cleanText.toLowerCase()} `;

  const brand = BRANDS.find((item) =>
    lowerText.includes(item.toLowerCase()),
  );

  const yearMatch = cleanText.match(/\b(19\d{2}|20\d{2})\b/);

  const priceMatch =
  cleanText.match(
    /prezzo\s*[:\-]?\s*(\d{1,3}(?:[.\s]\d{3})+|\d{4,6})\s*(?:€|euro)?/i
  ) ??
  cleanText.match(
    /(\d{1,3}(?:[.\s]\d{3})+|\d{4,6})\s*(?:€|euro)/i
  );
  
  const kmMatch =
    cleanText.match(
      /(\d{1,3}(?:[.\s]\d{3})+|\d{4,7})\s*(?:km|chilometri)\b/i,
    ) ??
    cleanText.match(
      /(?:km|chilometri)\s*[:\-]?\s*(\d{1,3}(?:[.\s]\d{3})+|\d{4,7})/i,
    );

  const euroMatch = cleanText.match(/\beuro\s*([3-6](?:\+)?)\b/i);

  const powerMatch = cleanText.match(
    /\b(\d{2,3})\s*(?:cv|cavalli|hp)\b/i,
  );

  const lengthMatch =
    cleanText.match(
      /(?:lunghezza|lungo)\s*[:\-]?\s*(\d{1,2}[.,]\d{1,2})\s*(?:m|mt|metri)\b/i,
    ) ??
    cleanText.match(
      /\b(\d{1,2}[.,]\d{1,2})\s*(?:m|mt|metri)\b/i,
    );

  const travelSeatsMatch = cleanText.match(
    /\b(\d{1,2})\s*posti\s*(?:viaggio|omologati)\b/i,
  );

  const bedsMatch = cleanText.match(
    /\b(\d{1,2})\s*posti\s*(?:letto|dormire)\b/i,
  );

  let model: string | undefined;

  if (brand) {
    const modelRegex = new RegExp(
      `${brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s+([A-Za-z0-9-]+(?:\\s+[A-Za-z0-9-]+){0,2})`,
      "i",
    );

    const modelMatch = cleanText.match(modelRegex);

    if (modelMatch) {
      model = modelMatch[1]
        .replace(
          /\b(del|anno|immatricolato|fiat|ford|ducato|transit)\b.*$/i,
          "",
        )
        .trim();
    }
  }

  const accessories = Object.entries(ACCESSORIES)
    .filter(([, aliases]) =>
      aliases.some((alias) =>
        lowerText.includes(alias.toLowerCase()),
      ),
    )
    .map(([name]) => name);

  return {
    brand,
    model,
    year: yearMatch ? Number(yearMatch[1]) : undefined,
    price: parseInteger(priceMatch?.[1]),
    kilometers: parseInteger(kmMatch?.[1]),
    euroClass: euroMatch ? `Euro ${euroMatch[1]}` : undefined,
    powerCv: powerMatch ? Number(powerMatch[1]) : undefined,
    lengthMeters: parseDecimal(lengthMatch?.[1]),
    travelSeats: travelSeatsMatch
      ? Number(travelSeatsMatch[1])
      : undefined,
    beds: bedsMatch ? Number(bedsMatch[1]) : undefined,
    accessories,
  };
}