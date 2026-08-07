import type { CamperAnalysis } from "@/features/parser/parser";
import type { AiEvaluation } from "@/types/aiEvaluation";

export type CamperStatus =
  | "da_valutare"
  | "contattato"
  | "documenti_ricevuti"
  | "visitato"
  | "finalista"
  | "scartato";

export interface CamperChecks {
  maintenanceHistory?: boolean;
  maintenanceInvoices?: boolean;
  timingBelt?: boolean;
  infiltrationTest?: boolean;
  tiresDot?: boolean;
  batteries?: boolean;
  ownersNumber?: boolean;
}

export interface CamperRecord {
  id: string;

  createdAt: string;
  updatedAt?: string;

  sourceUrl?: string;
  title: string;

  analysis: CamperAnalysis;
  evaluation: AiEvaluation;

  // Stato della trattativa
  status?: CamperStatus;

  // Verifiche effettuate
  checks?: CamperChecks;

  // Informazioni raccolte dopo l'analisi
  notes?: string;

  // Prezzo eventualmente trattato con il venditore
  negotiatedPrice?: number;
}