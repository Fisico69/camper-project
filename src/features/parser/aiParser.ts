import OpenAI from "openai";
import type { CamperAnalysis } from "./parser";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function parseWithAI(
  text: string,
): Promise<Partial<CamperAnalysis>> {
  const response = await openai.chat.completions.create({
    model: "gpt-4.1-mini",
    temperature: 0,

    messages: [
      {
        role: "system",
        content: `
Sei un esperto di camper usati.

Devi leggere un annuncio e restituire ESCLUSIVAMENTE un JSON valido.

Se un dato non è presente usa null.

Formato:

{
  "brand": "...",
  "model": "...",
  "year": null,
  "price": null,
  "kilometers": null,
  "euroClass": null,
  "powerCv": null,
  "lengthMeters": null,
  "travelSeats": null,
  "beds": null,
  "accessories":[]
}

Regole:

- estrai solo dati realmente presenti
- niente testo extra
- niente markdown
- solo JSON
- gli accessori devono essere un array di stringhe
- price e km devono essere numeri
- lengthMeters in metri (es. 6.98)
`,
      },

      {
        role: "user",
        content: text,
      },
    ],
  });

  const content = response.choices[0].message.content;

  if (!content) return {};

  try {
    return JSON.parse(content);
  } catch {
    console.log(content);
    return {};
  }
}