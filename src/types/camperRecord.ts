import type { CamperAnalysis } from "@/features/parser/parser";
import type { AiEvaluation } from "./aiEvaluation";

export interface CamperRecord {

  id: string;

  createdAt: string;

  sourceUrl?: string;

  title: string;

  analysis: CamperAnalysis;

  evaluation: AiEvaluation;

}