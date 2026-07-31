import model from "@/data/models/elnagh-duke-48.json";
import type { CamperAnalysis } from "@/features/parser/parser";

export type CamperEvaluation = {
  score: number;
  rating: string;
  marketPrice?: number;
  priceDifference?: number;
  strengths: string[];
  warnings: string[];
  checks: string[];
  missingInformation: string[];
};

export function evaluateCamper(
  analysis: CamperAnalysis,
): CamperEvaluation {
  let score = 30;

  const strengths: string[] = [];
  const warnings: string[] = [];
  const missingInformation: string[] = [];
  const checks = [...model.priorityChecks];

  const year = analysis.year?.toString();

  const marketPrice =
    year && year in model.averagePrice
      ? model.averagePrice[
          year as keyof typeof model.averagePrice
        ]
      : undefined;

  if (analysis.brand) {
    score += 4;
  } else {
    missingInformation.push("Marca");
  }

  if (analysis.model) {
    score += 4;
  } else {
    missingInformation.push("Modello");
  }

  if (analysis.year) {
    score += 5;
  } else {
    missingInformation.push("Anno di immatricolazione");
  }

  if (analysis.price) {
    score += 5;
  } else {
    missingInformation.push("Prezzo");
  }

  if (analysis.kilometers) {
    score += 5;

    if (analysis.kilometers < 120000) {
      strengths.push("Chilometraggio compatibile con l'età");
      score += 3;
    } else {
      warnings.push("Chilometraggio elevato");
      score -= 4;
    }
  } else {
    missingInformation.push("Chilometraggio");
  }

  if (analysis.euroClass) {
    score += 4;

    if (
      analysis.euroClass === "Euro 5" ||
      analysis.euroClass === "Euro 5+" ||
      analysis.euroClass === "Euro 6"
    ) {
      strengths.push("Classe ambientale favorevole");
      score += 3;
    } else {
      warnings.push(
        "Verificare le limitazioni alla circolazione",
      );
      score -= 3;
    }
  } else {
    missingInformation.push("Classe ambientale");
  }

  if (analysis.powerCv) {
    score += 3;
  } else {
    missingInformation.push("Potenza del motore");
  }

  if (analysis.lengthMeters) {
    score += 3;
  } else {
    missingInformation.push("Lunghezza");
  }

  if (analysis.travelSeats) {
    score += 4;
  } else {
    missingInformation.push("Posti omologati");
  }

  if (analysis.beds) {
    score += 3;
  } else {
    missingInformation.push("Posti letto");
  }

  if (analysis.accessories.length >= 7) {
    score += 10;
    strengths.push("Dotazione accessori molto completa");
  } else if (analysis.accessories.length >= 4) {
    score += 6;
    strengths.push("Buona dotazione di accessori");
  } else if (analysis.accessories.length > 0) {
    score += 2;
  } else {
    warnings.push("Nessun accessorio rilevato");
  }

  let priceDifference: number | undefined;

  if (marketPrice && analysis.price) {
    priceDifference = analysis.price - marketPrice;
    const percentageDifference =
      priceDifference / marketPrice;

    if (percentageDifference <= -0.08) {
      score += 10;
      strengths.push(
        "Prezzo sensibilmente inferiore alla media",
      );
    } else if (percentageDifference <= 0.05) {
      score += 7;
      strengths.push("Prezzo in linea con la media");
    } else if (percentageDifference <= 0.1) {
      warnings.push(
        "Prezzo leggermente superiore alla media",
      );
      score -= 2;
    } else {
      warnings.push(
        "Prezzo superiore di oltre il 10% alla media",
      );
      score -= 10;
    }
  } else {
    warnings.push("Prezzo non confrontabile");
  }

  warnings.push(...model.knownProblems);
  strengths.unshift(...model.strengths);

  score -= missingInformation.length * 2;
  score = Math.max(0, Math.min(100, score));

  return {
    score,
    rating: getRating(score),
    marketPrice,
    priceDifference,
    strengths: [...new Set(strengths)],
    warnings: [...new Set(warnings)],
    checks,
    missingInformation,
  };
}

function getRating(score: number): string {
  if (score >= 90) return "Molto interessante";
  if (score >= 80) return "Interessante";
  if (score >= 70) return "Da approfondire";
  if (score >= 60) return "Richiede attenzione";
  return "Informazioni insufficienti";
}