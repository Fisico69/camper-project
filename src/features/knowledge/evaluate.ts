import model from "@/data/models/elnagh-duke-48.json";
import type { CamperAnalysis } from "@/features/parser/parser";

export type CamperEvaluation = {
  score: number;
  marketPrice?: number;
  priceDifference?: number;
  strengths: string[];
  warnings: string[];
  checks: string[];
};

export function evaluateCamper(
  analysis: CamperAnalysis,
): CamperEvaluation {
  const year = analysis.year?.toString();
  const marketPrice =
    year && year in model.averagePrice
      ? model.averagePrice[
          year as keyof typeof model.averagePrice
        ]
      : undefined;

  let score = 50;
  const strengths: string[] = [];
  const warnings: string[] = [];
  const checks = [...model.priorityChecks];

  if (analysis.brand && analysis.model) score += 10;
  if (analysis.year) score += 5;
  if (analysis.kilometers) score += 5;
  if (analysis.euroClass) score += 5;
  if (analysis.travelSeats) score += 5;
  if (analysis.beds) score += 5;

  if (analysis.accessories.length >= 5) {
    score += 10;
    strengths.push("Dotazione accessori completa");
  }

  if (marketPrice && analysis.price) {
    const difference = analysis.price - marketPrice;

    if (difference <= 0) {
      score += 5;
      strengths.push("Prezzo in linea o inferiore alla media");
    } else if (difference > marketPrice * 0.1) {
      score -= 10;
      warnings.push("Prezzo superiore di oltre il 10% alla media");
    }

    return {
      score: Math.max(0, Math.min(100, score)),
      marketPrice,
      priceDifference: difference,
      strengths: [...model.strengths, ...strengths],
      warnings: [...model.knownProblems, ...warnings],
      checks,
    };
  }

  warnings.push("Prezzo medio non confrontabile");

  return {
    score: Math.max(0, Math.min(100, score)),
    marketPrice,
    strengths: [...model.strengths, ...strengths],
    warnings: [...model.knownProblems, ...warnings],
    checks,
  };
}
