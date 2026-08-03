import models from "@/data/models/models.json";

export type CamperModelRecord = {
  brand: string;
  model: string;
  years: number[];
  layout: string;
  engine: string;
  averagePrice: Record<string, number>;
  knownProblems: string[];
  strengths: string[];
  priorityChecks: string[];
};

const camperModels: CamperModelRecord[] =
  models as CamperModelRecord[];

function normalize(value?: string): string {
  return (value ?? "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
}

export function findModelRecord(
  brand?: string,
  model?: string,
): CamperModelRecord | undefined {
  if (!brand || !model) {
    return undefined;
  }

  const normalizedBrand = normalize(brand);
  const normalizedModel = normalize(model);

  return camperModels.find(
    (item) =>
      normalize(item.brand) === normalizedBrand &&
      normalize(item.model) === normalizedModel,
  );
}