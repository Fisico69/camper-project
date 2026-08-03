import { parseSubito } from "./sites/subito";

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
  Retrocamera: [
    "retrocamera",
    "telecamera posteriore",
  ],
  Tendalino: [
    "tendalino",
    "veranda",
  ],
  Portabici: [
    "portabici",
    "porta bici",
  ],
  TV: [
    "televisore",
    " tv ",
    "tv satellitare",
  ],
  "Antenna satellitare": [
    "antenna satellitare",
    "parabola",
  ],
  "Climatizzatore cabina": [
    "aria condizionata cabina",
    "climatizzatore cabina",
  ],
  "Climatizzatore cellula": [
    "aria condizionata cellula",
    "climatizzatore cellula",
  ],
  Truma: ["truma"],
  Boiler: ["boiler"],
};

function parseInteger(value?: string) {
  if (!value) return undefined;

  const n = Number(
    value.replace(/[.\s]/g, "")
  );

  return Number.isFinite(n)
    ? n
    : undefined;
}

function parseDecimal(value?: string) {
  if (!value) return undefined;

  const n = Number(
    value.replace(",", ".")
  );

  return Number.isFinite(n)
    ? n
    : undefined;
}

export function parseCamperListing(
  text: string,
): CamperAnalysis {

  const cleanText = text
    .replace(/\s+/g, " ")
    .trim();

  const lowerText =
    cleanText.toLowerCase();

  const brand = BRANDS.find((b) =>
    lowerText.includes(
      b.toLowerCase()
    )
  );

  let model: string | undefined;

  if (brand) {
    const regex = new RegExp(
      `${brand}\\s+([A-Za-z0-9-]+(?:\\s+[A-Za-z0-9-]+){0,2})`,
      "i"
    );

    const match =
      cleanText.match(regex);

    if (match) {
      model = match[1]
        .replace(
          /\b(fiat|ford|ducato|transit|anno)\b.*$/i,
          ""
        )
        .trim();
    }
  }

  const year =
    cleanText.match(
      /\b(19\d{2}|20\d{2})\b/
    );

  const price =
    cleanText.match(
      /(\d{1,3}(?:[.\s]\d{3})+|\d{4,6})\s*(?:€|euro)/i
    );

  const km =
    cleanText.match(
      /(\d{1,3}(?:[.\s]\d{3})+|\d{4,7})\s*(?:km|chilometri)/i
    );

  const euro =
    cleanText.match(
      /\beuro\s*([3-6](?:\+)?)\b/i
    );

  const cv =
    cleanText.match(
      /(\d{2,3})\s*(?:cv|hp)/i
    );

  const length =
    cleanText.match(
      /(\d{1,2}[.,]\d{1,2})\s*(?:m|mt|metri)/i
    );

  const travel =
    cleanText.match(
      /(\d)\s*posti\s*(?:viaggio|omologati)/i
    );

  const beds =
    cleanText.match(
      /(\d)\s*posti\s*(?:letto|dormire)/i
    );

  const accessories = Object.entries(
    ACCESSORIES
  )
    .filter(([, aliases]) =>
      aliases.some((a) =>
        lowerText.includes(
          a.toLowerCase()
        )
      )
    )
    .map(([name]) => name);

  const analysis: CamperAnalysis = {
    brand,
    model,
    year: year
      ? Number(year[1])
      : undefined,
    price: parseInteger(price?.[1]),
    kilometers: parseInteger(
      km?.[1]
    ),
    euroClass: euro
      ? `Euro ${euro[1]}`
      : undefined,
    powerCv: cv
      ? Number(cv[1])
      : undefined,
    lengthMeters:
      parseDecimal(length?.[1]),
    travelSeats: travel
      ? Number(travel[1])
      : undefined,
    beds: beds
      ? Number(beds[1])
      : undefined,
    accessories,
  };

  if (
    lowerText.includes("subito.it")
  ) {
    Object.assign(
      analysis,
      parseSubito(text)
    );
  }

  return analysis;
}