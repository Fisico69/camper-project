import type { CamperAnalysis } from "@/features/parser/parser";
import type { AiEvaluation } from "@/types/aiEvaluation";
import { buildKnowledge } from "@/knowledge";

export function buildAiPrompt(text: string): string {
  return `
Sei un esperto nell'analisi di annunci di camper usati.

Leggi esclusivamente il contenuto dell'annuncio fornito e restituisci ESCLUSIVAMENTE un oggetto JSON valido.

Non usare markdown.
Non aggiungere commenti.
Non aggiungere spiegazioni prima o dopo il JSON.

Usa esattamente questa struttura:

{
  "brand": null,
  "model": null,
  "year": null,
  "price": null,
  "kilometers": null,
  "euroClass": null,
  "powerCv": null,
  "lengthMeters": null,
  "travelSeats": null,
  "beds": null,
  "accessories": []
}

REGOLE GENERALI

- Non inventare informazioni.
- Usa null quando un dato non è chiaramente presente.
- Usa numeri senza simboli, punti delle migliaia o unità di misura.
- Ignora menu, footer, annunci correlati, ricerche simili e informazioni sul venditore.
- Considera soltanto titolo, descrizione e dati principali dell'annuncio.

MARCA E MODELLO

- brand deve contenere soltanto la marca.
- model deve contenere il modello completo senza ripetere la marca.
- Usa preferibilmente marca e modello presenti nel titolo.
- Esempio:
  Titolo: "KNAUS Sun Traveller 630 mansardato"
  brand: "Knaus"
  model: "Sun Traveller 630"
- Non includere nel modello parole generiche come:
  - camper
  - mansardato
  - motorhome
  - semintegrale
  - qualsiasi prova

ANNO

- year deve essere esclusivamente l'anno di immatricolazione.
- Se trovi "03/2002", year deve essere 2002.
- Non usare anni riferiti a:
  - revisione
  - pneumatici
  - manutenzione
  - sigillatura
  - batterie
  - accessori
  - fotografie

PREZZO

- price deve essere un numero intero.
- Esempio: "26.500 €" diventa 26500.
- Non confondere il prezzo del camper con bollo, rate, finanziamenti o accessori.

CHILOMETRI

- kilometers deve essere un numero intero.
- Esempio: "62.600 km" diventa 62600.

CLASSE EURO

- euroClass deve essere valorizzata solo se dichiarata chiaramente.
- Valori ammessi:
  - Euro 3
  - Euro 4
  - Euro 5
  - Euro 5+
  - Euro 6
- Non dedurre la classe Euro dall'anno o dal motore.

POTENZA

- powerCv deve contenere esclusivamente i cavalli.
- Esempio: "127 cv" diventa 127.
- Non usare potenza di inverter, pannelli solari o altri accessori.

LUNGHEZZA

- lengthMeters deve essere espressa in metri.
- Converti correttamente:
  - 624 cm diventa 6.24
  - 710 cm diventa 7.1
  - 6,24 m diventa 6.24
- Non confondere larghezza, altezza o dimensione del garage con la lunghezza.

POSTI

- travelSeats deve contenere soltanto i posti omologati per il viaggio.
- Riconosci anche espressioni come:
  - posti in marcia
  - posti viaggio
  - posti omologati
- Ignora frasi come:
  - living 4 posti
  - dinette 4 posti
  - tavolo 4 posti

- beds deve contenere soltanto i posti letto.
- Esempio:
  "5 posti letto, 6 posti in marcia"
  beds = 5
  travelSeats = 6

ACCESSORI

- Inserisci soltanto accessori realmente dichiarati.
- Usa nomi brevi e normalizzati.
- Non inserire frasi descrittive.
- Evita duplicati.

Esempi di normalizzazione:

- fotovoltaico, pannelli fotovoltaici, pannelli solari
  -> "Pannello solare"

- telecamera posteriore
  -> "Retrocamera"

- parabola, antenna SAT
  -> "Antenna satellitare"

- aria condizionata cellula
  -> "Climatizzatore cellula"

- aria condizionata cabina
  -> "Climatizzatore cabina"

- sospensioni AL-KO ad aria
  -> "Sospensioni ad aria AL-KO"

- doppia batteria servizi
  -> "Doppia batteria servizi"

- portabici Fiamma 4 posti
  -> "Portabici"

- inverter 2000 W
  -> "Inverter 2000 W"

Non inserire tra gli accessori:

- distribuzione
- tagliando
- revisione
- pneumatici
- assenza di infiltrazioni
- chilometraggio
- immatricolazione
- bollo
- marca del motore

ANNUNCIO:

${text}
`.trim();
}

export function buildEvaluationPrompt(
  analysis: CamperAnalysis,
  rawText: string,
): string {
  return `
${buildKnowledge()}

Sei un esperto nella valutazione di camper usati.

Analizza i dati estratti e il testo originale dell'annuncio.

Restituisci ESCLUSIVAMENTE un JSON valido, senza markdown, commenti o spiegazioni.

Usa esattamente questa struttura:

{
  "score": 0,
  "summary": null,
  "strengths": [],
  "weaknesses": [],
  "risks": [],
  "questions": [],
  "priceOpinion": null,
  "recommendation": null
}

Regole:

- Non inventare dati tecnici, storici o di mercato.
- score deve essere un numero intero da 0 a 100.
- summary deve essere una sintesi breve e concreta.
- strengths deve contenere solo punti di forza supportati dall'annuncio.
- weaknesses deve contenere criticità e informazioni mancanti.
- risks deve contenere i controlli da effettuare prima dell'acquisto.
- questions deve contenere domande già pronte da inviare al venditore.
- priceOpinion deve essere breve:
  - "Prezzo interessante"
  - "Prezzo in linea"
  - "Prezzo alto"
  - "Non valutabile"
- recommendation deve essere prudente e sintetica.
- Non considerare verificata l'assenza di infiltrazioni senza un test recente documentato.
- Non considerare documentata la manutenzione senza fatture o storico verificabile.
- Non inventare una stima di mercato se non ci sono dati sufficienti.
- Distingui sempre tra dichiarazioni del venditore e verifiche documentate.

DATI ESTRATTI:

${JSON.stringify(analysis, null, 2)}

TESTO ORIGINALE:

${rawText}
`.trim();
}

export function parseAiJson(value: string): CamperAnalysis {
  const parsed = parseJsonObject(value);

  return {
    brand: toOptionalString(parsed.brand),
    model: toOptionalString(parsed.model),
    year: toOptionalNumber(parsed.year),
    price: toOptionalNumber(parsed.price),
    kilometers: toOptionalNumber(parsed.kilometers),
    euroClass: toOptionalString(parsed.euroClass),
    powerCv: toOptionalNumber(parsed.powerCv),
    lengthMeters: toOptionalNumber(parsed.lengthMeters),
    travelSeats: toOptionalNumber(parsed.travelSeats),
    beds: toOptionalNumber(parsed.beds),
    accessories: toStringArray(parsed.accessories),
  };
}

export function parseEvaluationJson(
  value: string,
): AiEvaluation {
  const parsed = parseJsonObject(value);

  return {
    score:
      clampScore(toOptionalNumber(parsed.score)) ?? 0,

    summary:
      toOptionalString(parsed.summary) ??
      "Valutazione non disponibile",

    strengths: toStringArray(parsed.strengths),

    weaknesses: toStringArray(parsed.weaknesses),

    risks: toStringArray(parsed.risks),

    questions: toStringArray(parsed.questions),

    priceOpinion:
      toOptionalString(parsed.priceOpinion) ??
      "Non valutabile",

    recommendation:
      toOptionalString(parsed.recommendation) ??
      "Verificare le informazioni mancanti prima dell'acquisto",
  };
}

function parseJsonObject(
  value: string,
): Record<string, unknown> {
  const cleaned = value
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (
    firstBrace === -1 ||
    lastBrace === -1 ||
    lastBrace <= firstBrace
  ) {
    throw new Error(
      "Nessun oggetto JSON valido trovato.",
    );
  }

  const jsonOnly = cleaned.slice(
    firstBrace,
    lastBrace + 1,
  );

  const parsed: unknown = JSON.parse(jsonOnly);

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    Array.isArray(parsed)
  ) {
    throw new Error(
      "Il contenuto non è un oggetto JSON valido.",
    );
  }

  return parsed as Record<string, unknown>;
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return [
    ...new Set(
      value
        .filter(
          (item): item is string =>
            typeof item === "string",
        )
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}

function toOptionalString(
  value: unknown,
): string | undefined {
  return typeof value === "string" && value.trim()
    ? value.trim()
    : undefined;
}

function toOptionalNumber(
  value: unknown,
): number | undefined {
  if (
    typeof value === "number" &&
    Number.isFinite(value)
  ) {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value
      .trim()
      .replace(/\s/g, "")
      .replace(/\.(?=\d{3}(?:\D|$))/g, "")
      .replace(",", ".")
      .replace(/[^\d.-]/g, "");

    if (!normalized) {
      return undefined;
    }

    const number = Number(normalized);

    return Number.isFinite(number)
      ? number
      : undefined;
  }

  return undefined;
}

function clampScore(
  value?: number,
): number | undefined {
  if (value === undefined) {
    return undefined;
  }

  return Math.max(
    0,
    Math.min(100, Math.round(value)),
  );
}
