import type { CamperAnalysis } from "@/features/parser/parser";
import { buildEvaluationPrompt } from "../manualAi";

export function createEvaluationPrompt(
  analysis: CamperAnalysis,
  rawText: string,
) {
  return buildEvaluationPrompt(
    analysis,
    rawText,
  );
}