import type { CamperAnalysis } from "@/features/parser/parser";
import type { AiEvaluation } from "@/types/aiEvaluation";
import type { CamperRecord } from "@/types/camperRecord";

export function createRecord(
  title: string,
  analysis: CamperAnalysis,
  evaluation: AiEvaluation,
  sourceUrl?: string,
): CamperRecord {
  const now = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,

    sourceUrl,
    title,

    analysis,
    evaluation,

    status: "da_valutare",

    checks: {
      maintenanceHistory: false,
      maintenanceInvoices: false,
      timingBelt: false,
      infiltrationTest: false,
      tiresDot: false,
      batteries: false,
      ownersNumber: false,
    },

    notes: "",
  };
}
