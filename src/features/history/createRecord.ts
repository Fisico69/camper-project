import type { CamperAnalysis } from "@/features/parser/parser";
import type { AiEvaluation } from "@/types/aiEvaluation";
import type { CamperRecord } from "@/types/camperRecord";

export function createRecord(
  title: string,
  analysis: CamperAnalysis,
  evaluation: AiEvaluation,
  sourceUrl?: string,
): CamperRecord {

  return {

    id: crypto.randomUUID(),

    createdAt: new Date().toISOString(),

    title,

    sourceUrl,

    analysis,

    evaluation,

  };

}