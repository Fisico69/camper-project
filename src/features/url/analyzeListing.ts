import type { CamperAnalysis } from "@/features/parser/parser";

type AnalyzeListingResponse = {
  analysis: CamperAnalysis;
  text: string;
  title: string;
  sourceUrl: string;
};

export async function analyzeListing(
  url: string,
): Promise<AnalyzeListingResponse> {
  const response = await fetch(
    "/api/analyze-listing",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ url }),
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error ??
        "Impossibile analizzare l'annuncio",
    );
  }

  return data;
}