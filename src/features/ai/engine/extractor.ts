import { buildAiPrompt } from "../manualAi";

export function createExtractionPrompt(
  text: string,
) {
  return buildAiPrompt(text);
}