import type { CamperAnalysis } from "../parser";
import { cleanSubito } from "./cleanSubito";

const BRANDS = [
  "Roller Team",
  "McLouis",
  "Mobilvetta",
  "Elnagh",
  "Laika",
  "Rimor",
  "Hymer",
  "Challenger",
  "Bürstner",
  "Burstner",
  "Adria",
  "Dethleffs",
  "Knaus",
  "Benimar",
  "Pilote",
  "Arca",
  "CI",
];

function parseInteger(value?: string): number | undefined {
  if (!value) {
    return undefined;
  }

  const number = Number(value.replace(/[.\s]/g, ""));

  return Number.isFinite(number)
    ? number
    : undefined;
}

function parseDecimal(value?: string): number | undefined {
  if (!value) {
    return undefined;
  }

  const number = Number(value.replace(",", "."));

  return Number.isFinite(number)
    ? number
    : undefined;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function cleanTitle(value: string): string {
  return value
    .replace(/^#+\s*/, "")
    .replace(/\[(.*?)\]\(.*?\)/g, "$1")
    .replace(/\s*-\s*Caravan e Camper.*$/i, "")
    .replace(/\s+-\s*$/i, "")
    .trim();
}

function findTitle(rawText: string): string {
  const lines = rawText
    .split("\n")
    .map((line) => cleanTitle(line))
    .filter(Boolean);

  /*
   * La route inserisce il titolo dell'annuncio
   * come prima riga del testo.
   */
  const firstLine = lines[0] ?? "";

  const startsWithKnownBrand = BRANDS.some((brand) =>
    firstLine
      .toLowerCase()
      .startsWith(brand.toLowerCase()),
  );

  if (startsWithKnownBrand) {
    return firstLine;
  }

  /*
   * Fallback: cerca una riga che inizi con una marca.
   * Usiamo startsWith per evitare che "CI" venga preso
   * dalla parola "Clitunno".
   */
  return (
    lines.find((line) =>
      BRANDS.some((brand) =>
        line
          .toLowerCase()
          .startsWith(brand.toLowerCase()),
      ),
    ) ?? firstLine
  );
}

export function parseSubito(
  text: string,
): Partial<CamperAnalysis> {
  const rawText = text
    .replace(/\r/g, "")
    .trim();

  const title = findTitle(rawText);
  const cleanText = cleanSubito(rawText);

  const brand = BRANDS.find((item) =>
    title
      .toLowerCase()
      .startsWith(item.toLowerCase()),
  );

  let model: string | undefined;

  if (brand) {
    const modelMatch = title.match(
      new RegExp(
        `^${escapeRegex(brand)}\\s+(.+)$`,
        "i",
      ),
    );

    model = modelMatch?.[1]
      ?.replace(/\s+-\s*$/i, "")
      .replace(/\s*-\s*Caravan e Camper.*$/i, "")
      .trim();

    if (!model) {
      model = undefined;
    }
  }

  /*
   * Il prezzo si trova normalmente prima della descrizione,
   * quindi viene cercato nel testo completo.
   */
  const priceMatch =
    rawText.match(
      /(?:^|\n)\s*(\d{1,3}(?:[.\s]\d{3})+|\d{4,6})\s*€(?:\s|\n|$)/m,
    ) ??
    rawText.match(
      /prezzo\s*[:\-]?\s*(\d{1,3}(?:[.\s]\d{3})+|\d{4,6})\s*(?:€|euro)/i,
    );

  /*
   * Cerca i chilometri prima nei campi etichettati,
   * poi nella descrizione.
   */
  const kilometersMatch =
    rawText.match(
      /(?:chilometraggio|chilometri|km)\s*[:\-]?\s*(\d{1,3}(?:[.\s]\d{3})+|\d{4,7})/i,
    ) ??
    cleanText.match(
      /(?:chilometraggio|chilometri|km)\s*[:\-]?\s*(\d{1,3}(?:[.\s]\d{3})+|\d{4,7})/i,
    ) ??
    cleanText.match(
      /(\d{1,3}(?:[.\s]\d{3})+|\d{4,7})\s*(?:km|chilometri)\b/i,
    );

  /*
   * L'anno viene accettato solo se associato
   * all'immatricolazione. Non usiamo un anno generico,
   * altrimenti prenderebbe gomme 2024 o revisione 2026.
   */
  const yearMatch =
    rawText.match(
      /(?:anno|immatricolazione|immatricolato|immatricolata)\s*[:\-]?\s*(19\d{2}|20\d{2})/i,
    ) ??
    cleanText.match(
      /(?:anno|immatricolazione|immatricolato|immatricolata)\s*[:\-]?\s*(19\d{2}|20\d{2})/i,
    );

  const euroMatch =
    cleanText.match(
      /\b(?:classe\s*)?euro\s*([3-6](?:\+)?)\b/i,
    ) ??
    rawText.match(
      /\b(?:classe\s*)?euro\s*([3-6](?:\+)?)\b/i,
    );

  const powerMatch =
    cleanText.match(
      /\b(\d{2,3})\s*(?:cv|cavalli|hp)\b/i,
    ) ??
    rawText.match(
      /\b(\d{2,3})\s*(?:cv|cavalli|hp)\b/i,
    );

  const lengthMatch =
    cleanText.match(
      /(?:lunghezza|lungo)\s*[:\-]?\s*(\d{1,2}[.,]\d{1,2})\s*(?:m|mt|metri)\b/i,
    ) ??
    rawText.match(
      /(?:lunghezza|lungo)\s*[:\-]?\s*(\d{1,2}[.,]\d{1,2})\s*(?:m|mt|metri)\b/i,
    );

  const travelSeatsMatch =
    cleanText.match(
      /(\d{1,2})\s*posti\s*(?:viaggio|omologati)\b/i,
    ) ??
    cleanText.match(
      /posti\s*(?:viaggio|omologati)\s*[:\-]?\s*(\d{1,2})/i,
    ) ??
    rawText.match(
      /(\d{1,2})\s*posti\s*(?:viaggio|omologati)\b/i,
    );

  const bedsMatch =
    cleanText.match(
      /(\d{1,2})\s*posti\s*(?:letto|dormire)\b/i,
    ) ??
    cleanText.match(
      /posti\s*letto\s*[:\-]?\s*(\d{1,2})/i,
    ) ??
    rawText.match(
      /(\d{1,2})\s*posti\s*(?:letto|dormire)\b/i,
    );

  console.log("===== SUBITO PARSER =====");
  console.log("Titolo:", title);
  console.log("Marca:", brand);
  console.log("Modello:", model);
  console.log("=========================");

  return {
    brand,
    model,
    year: yearMatch
      ? Number(yearMatch[1])
      : undefined,
    price: parseInteger(priceMatch?.[1]),
    kilometers: parseInteger(
      kilometersMatch?.[1],
    ),
    euroClass: euroMatch
      ? `Euro ${euroMatch[1]}`
      : undefined,
    powerCv: powerMatch
      ? Number(powerMatch[1])
      : undefined,
    lengthMeters: parseDecimal(
      lengthMatch?.[1],
    ),
    travelSeats: travelSeatsMatch
      ? Number(travelSeatsMatch[1])
      : undefined,
    beds: bedsMatch
      ? Number(bedsMatch[1])
      : undefined,
  };
}