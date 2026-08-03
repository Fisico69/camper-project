import type { CamperAnalysis } from "@/features/parser/parser";

export type QualityImportance = "high" | "medium" | "low";

export type QualityCheck = {
  label: string;
  found: boolean;
  importance: QualityImportance;
};

export type ListingQuality = {
  completeness: number;
  rating: string;
  checks: QualityCheck[];
  positiveItems: string[];
  missingItems: string[];
};

type CheckDefinition = {
  label: string;
  importance: QualityImportance;
  weight: number;
  detect: (
    text: string,
    analysis: CamperAnalysis,
  ) => boolean;
};

const CHECKS: CheckDefinition[] = [
  {
    label: "Marca e modello",
    importance: "high",
    weight: 10,
    detect: (_text, analysis) =>
      Boolean(analysis.brand && analysis.model),
  },
  {
    label: "Anno di immatricolazione",
    importance: "high",
    weight: 8,
    detect: (_text, analysis) =>
      Boolean(analysis.year),
  },
  {
    label: "Prezzo",
    importance: "high",
    weight: 8,
    detect: (_text, analysis) =>
      Boolean(analysis.price),
  },
  {
    label: "Chilometraggio",
    importance: "high",
    weight: 8,
    detect: (_text, analysis) =>
      Boolean(analysis.kilometers),
  },
  {
    label: "Classe ambientale",
    importance: "medium",
    weight: 5,
    detect: (_text, analysis) =>
      Boolean(analysis.euroClass),
  },
  {
    label: "Posti viaggio",
    importance: "high",
    weight: 6,
    detect: (_text, analysis) =>
      Boolean(analysis.travelSeats),
  },
  {
    label: "Posti letto",
    importance: "medium",
    weight: 4,
    detect: (_text, analysis) =>
      Boolean(analysis.beds),
  },
  {
    label: "Storico tagliandi o manutenzione",
    importance: "high",
    weight: 10,
    detect: (text) =>
      containsAny(text, [
        "tagliandi",
        "tagliando",
        "manutenzione documentata",
        "storico manutenzione",
        "fatture manutenzione",
      ]),
  },
  {
    label: "Distribuzione documentata",
    importance: "high",
    weight: 10,
    detect: (text) =>
      containsAny(text, [
        "distribuzione fatta",
        "distribuzione eseguita",
        "distribuzione sostituita",
        "cinghia sostituita",
        "cinghia distribuzione",
        "catena di distribuzione",
      ]),
  },
  {
    label: "Test infiltrazioni",
    importance: "high",
    weight: 10,
    detect: (text) =>
      containsAny(text, [
        "test infiltrazioni",
        "controllo infiltrazioni",
        "nessuna infiltrazione",
        "cellula controllata",
      ]),
  },
  {
    label: "Età o DOT pneumatici",
    importance: "medium",
    weight: 5,
    detect: (text) =>
      containsAny(text, [
        "dot",
        "pneumatici nuovi",
        "gomme nuove",
        "pneumatici sostituiti",
        "gomme sostituite",
      ]),
  },
  {
    label: "Stato delle batterie",
    importance: "medium",
    weight: 4,
    detect: (text) =>
      containsAny(text, [
        "batteria servizi",
        "batterie servizi",
        "batteria motore",
        "batterie nuove",
        "batteria nuova",
      ]),
  },
  {
    label: "Numero di proprietari",
    importance: "medium",
    weight: 4,
    detect: (text) =>
      containsAny(text, [
        "unico proprietario",
        "primo proprietario",
        "secondo proprietario",
        "due proprietari",
        "proprietari precedenti",
      ]),
  },
  {
    label: "Elenco degli accessori",
    importance: "low",
    weight: 4,
    detect: (_text, analysis) =>
      analysis.accessories.length >= 3,
  },
  {
    label: "Documentazione o fatture disponibili",
    importance: "high",
    weight: 4,
    detect: (text) =>
      containsAny(text, [
        "fattura",
        "fatture",
        "documentazione disponibile",
        "documentato",
        "ricevute",
      ]),
  },
];

export function evaluateListingQuality(
  text: string,
  analysis: CamperAnalysis,
): ListingQuality {
  const checks: QualityCheck[] = CHECKS.map(
    (check) => ({
      label: check.label,
      importance: check.importance,
      found: check.detect(text, analysis),
    }),
  );

  const maximumScore = CHECKS.reduce(
    (total, check) => total + check.weight,
    0,
  );

  const obtainedScore = CHECKS.reduce(
    (total, check, index) =>
      total +
      (checks[index]?.found ? check.weight : 0),
    0,
  );

  const completeness = Math.round(
    (obtainedScore / maximumScore) * 100,
  );

  return {
    completeness,
    rating: getQualityRating(completeness),
    checks,
    positiveItems: checks
      .filter((check) => check.found)
      .map((check) => check.label),
    missingItems: checks
      .filter((check) => !check.found)
      .map((check) => check.label),
  };
}

function containsAny(
  text: string,
  values: string[],
): boolean {
  const normalizedText = text.toLowerCase();

  return values.some((value) =>
    normalizedText.includes(value.toLowerCase()),
  );
}

function getQualityRating(score: number): string {
  if (score >= 85) {
    return "Annuncio molto completo";
  }

  if (score >= 70) {
    return "Annuncio abbastanza completo";
  }

  if (score >= 50) {
    return "Annuncio da approfondire";
  }

  return "Annuncio poco trasparente";
}