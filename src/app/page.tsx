"use client";

import { cleanListing } from "@/features/parser/cleanListing";
import { FormEvent, useState } from "react";
import type { CamperAnalysis } from "@/features/parser/parser";
import {
  CamperEvaluation,
  evaluateCamper,
} from "@/features/knowledge/evaluate";
import {
  ListingQuality,
  QualityImportance,
  evaluateListingQuality,
} from "@/features/knowledge/quality";
import { fetchListing } from "@/features/url/fetchListing";
import { isUrl } from "@/features/url/isUrl";
import EquipmentGrid from "@/components/equipment/EquipmentGrid";
import CamperHeroCard from "@/components/analysis/CamperHeroCard";
import {
  buildAiPrompt,
  parseAiJson,
} from "@/features/ai/manualAi";
import { createRecord } from "@/features/history/createRecord";
import { addCamper } from "@/storage/localStorage";

export default function Home() {
  const [listing, setListing] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiJson, setAiJson] = useState("");

  const [analysis, setAnalysis] =
    useState<CamperAnalysis | null>(null);
  const [evaluation, setEvaluation] =
    useState<CamperEvaluation | null>(null);
  const [quality, setQuality] =
    useState<ListingQuality | null>(null);

  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!listing.trim()) {
      setError("Incolla un link o il testo dell’annuncio.");
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis(null);
    setEvaluation(null);
    setQuality(null);
    setAiJson("");

    try {
  const text = isUrl(listing)
    ? await fetchListing(listing)
    : listing;

  const cleanedText = cleanListing(text);

  setSourceText(cleanedText);
  setAiPrompt(buildAiPrompt(cleanedText));
} catch (currentError) {
  console.error(currentError);
  setError(
    "Non è stato possibile recuperare l’annuncio. Prova a incollare direttamente il testo.",
  );
} finally {
  setLoading(false);
}
  }

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(aiPrompt);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError("Copia automatica non riuscita.");
    }
  }

  function openChatGpt() {
    window.open("https://chatgpt.com", "_blank", "noopener,noreferrer");
  }

  function importAiAnalysis() {
    try {
      const parsed = parseAiJson(aiJson);
      const evaluated = evaluateCamper(parsed);
      const listingQuality = evaluateListingQuality(
        sourceText,
        parsed,
      );

      setAnalysis(parsed);
      setEvaluation(evaluated);
      setQuality(listingQuality);

      const record = createRecord(
        [parsed.brand, parsed.model]
          .filter(Boolean)
          .join(" ") || "Camper senza nome",
        parsed,
        {
          score: evaluated.score,
          summary: evaluated.rating,
          strengths: evaluated.strengths,
          weaknesses: evaluated.warnings,
          risks: evaluated.checks,
          questions: evaluated.checks.map(
            (check) =>
              `Può fornire informazioni o documentazione su: ${check}?`,
          ),
          priceOpinion: evaluated.marketPrice
            ? `Valore medio stimato: ${evaluated.marketPrice.toLocaleString(
                "it-IT",
              )} €`
            : "Prezzo non valutabile con i dati disponibili",
          recommendation:
            evaluated.score >= 80
              ? "Annuncio interessante, da verificare con i controlli indicati."
              : "Approfondire le informazioni mancanti prima dell'acquisto.",
        },
        isUrl(listing) ? listing : undefined,
      );

      addCamper(record);
      setError("");
    } catch (currentError) {
      console.error(currentError);
      setError(
        "Il testo incollato non è un JSON valido. Copia soltanto il JSON restituito da ChatGPT.",
      );
    }
  }

  function resetAnalysis() {
    setListing("");
    setSourceText("");
    setAiPrompt("");
    setAiJson("");
    setAnalysis(null);
    setEvaluation(null);
    setQuality(null);
    setError("");
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-slate-900">
            Camper Project
          </h1>

          <p className="mt-4 text-lg text-slate-600">
            Analizza un annuncio di camper con ChatGPT Plus.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <label
            htmlFor="listing"
            className="font-semibold text-slate-900"
          >
            Link o testo dell’annuncio
          </label>

          <textarea
            id="listing"
            value={listing}
            onChange={(event) => setListing(event.target.value)}
            className="mt-3 h-40 w-full rounded-xl border border-slate-300 bg-white p-4 text-slate-900"
            placeholder="Incolla il link di Subito oppure il testo dell’annuncio..."
          />

          <button
            type="submit"
            disabled={loading}
            className="mt-5 w-full rounded-xl bg-blue-600 py-4 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Recupero annuncio in corso..."
              : "Prepara analisi con ChatGPT"}
          </button>
        </form>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
            {error}
          </div>
        )}

        {aiPrompt && !analysis && (
          <section className="mt-8 rounded-xl border border-indigo-200 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900">
              Analisi con ChatGPT Plus
            </h2>

            <ol className="mt-4 space-y-2 text-slate-700">
              <li>1. Copia il prompt.</li>
              <li>2. Apri ChatGPT e incollalo.</li>
              <li>3. Copia il JSON restituito.</li>
              <li>4. Incolla il JSON qui sotto.</li>
            </ol>

            <textarea
              readOnly
              value={aiPrompt}
              className="mt-5 h-64 w-full rounded-xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-800"
            />

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={copyPrompt}
                className="rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700"
              >
                {copied ? "Prompt copiato" : "Copia prompt"}
              </button>

              <button
                type="button"
                onClick={openChatGpt}
                className="rounded-xl border border-indigo-300 bg-white py-3 font-semibold text-indigo-700 hover:bg-indigo-50"
              >
                Apri ChatGPT
              </button>
            </div>

            <label
              htmlFor="aiJson"
              className="mt-8 block font-semibold text-slate-900"
            >
              JSON restituito da ChatGPT
            </label>

            <textarea
              id="aiJson"
              value={aiJson}
              onChange={(event) => setAiJson(event.target.value)}
              className="mt-3 h-64 w-full rounded-xl border border-slate-300 bg-white p-4 font-mono text-sm text-slate-900"
              placeholder='Incolla qui il JSON, per esempio: {"brand":"Mobilvetta", ...}'
            />

            <button
              type="button"
              onClick={importAiAnalysis}
              className="mt-4 w-full rounded-xl bg-green-600 py-4 font-semibold text-white hover:bg-green-700"
            >
              Importa analisi
            </button>
          </section>
        )}

        {analysis && evaluation && quality && (
          <>
            <CamperHeroCard
              analysis={analysis}
              score={evaluation.score}
            />

            <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <h2 className="text-2xl font-bold text-slate-900">
                  Dati rilevati
                </h2>

                <button
                  type="button"
                  onClick={resetAnalysis}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Nuova analisi
                </button>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Result label="Marca" value={analysis.brand} />
                <Result label="Modello" value={analysis.model} />
                <Result label="Anno" value={analysis.year} />

                <Result
                  label="Prezzo"
                  value={
                    analysis.price
                      ? `${analysis.price.toLocaleString("it-IT")} €`
                      : undefined
                  }
                />

                <Result
                  label="Chilometri"
                  value={
                    analysis.kilometers
                      ? analysis.kilometers.toLocaleString("it-IT")
                      : undefined
                  }
                />

                <Result
                  label="Classe Euro"
                  value={analysis.euroClass}
                />

                <Result
                  label="Potenza"
                  value={
                    analysis.powerCv
                      ? `${analysis.powerCv} CV`
                      : undefined
                  }
                />

                <Result
                  label="Lunghezza"
                  value={
                    analysis.lengthMeters
                      ? `${analysis.lengthMeters} m`
                      : undefined
                  }
                />

                <Result
                  label="Posti viaggio"
                  value={analysis.travelSeats}
                />

                <Result
                  label="Posti letto"
                  value={analysis.beds}
                />
              </div>

              <div className="mt-6">
                <h3 className="font-semibold text-slate-900">
                  Equipaggiamento
                </h3>

                <EquipmentGrid
                  accessories={analysis.accessories}
                />
              </div>
            </section>

            <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Qualità dell’annuncio
                  </h2>

                  <p className="mt-1 text-slate-600">
                    {quality.rating}
                  </p>
                </div>

                <ScoreBox
                  label="Completezza"
                  value={`${quality.completeness}/100`}
                  variant="indigo"
                />
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {quality.checks.map((check) => (
                  <div
                    key={check.label}
                    className={`rounded-lg border p-4 ${
                      check.found
                        ? "border-green-200 bg-green-50"
                        : check.importance === "high"
                          ? "border-red-200 bg-red-50"
                          : "border-amber-200 bg-amber-50"
                    }`}
                  >
                    <div className="flex gap-3">
                      <span>{check.found ? "✓" : "✕"}</span>

                      <div>
                        <div className="font-medium text-slate-900">
                          {check.label}
                        </div>

                        {!check.found && (
                          <div className="mt-1 text-xs uppercase text-slate-500">
                            Priorità{" "}
                            {translateImportance(check.importance)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Valutazione
                  </h2>

                  <p className="mt-1 text-slate-600">
                    {evaluation.rating}
                  </p>
                </div>

                <ScoreBox
                  label="Punteggio"
                  value={`${evaluation.score}/100`}
                  variant="blue"
                />
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Result
                  label="Valore medio stimato"
                  value={
                    evaluation.marketPrice
                      ? `${evaluation.marketPrice.toLocaleString("it-IT")} €`
                      : undefined
                  }
                />

                <Result
                  label="Differenza dal valore medio"
                  value={
                    evaluation.priceDifference !== undefined
                      ? `${evaluation.priceDifference > 0 ? "+" : ""}${evaluation.priceDifference.toLocaleString("it-IT")} €`
                      : undefined
                  }
                />
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <ListCard
                  title="Punti favorevoli"
                  items={evaluation.strengths}
                  variant="positive"
                />

                <ListCard
                  title="Avvertenze"
                  items={evaluation.warnings}
                  variant="warning"
                />

                <ListCard
                  title="Controlli consigliati"
                  items={evaluation.checks}
                  variant="neutral"
                />
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

function Result({
  label,
  value,
}: {
  label: string;
  value?: string | number;
}) {
  return (
    <div className="rounded-lg bg-slate-50 p-4">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-1 font-semibold text-slate-900">
        {value ?? "Non rilevato"}
      </div>
    </div>
  );
}

function ScoreBox({
  label,
  value,
  variant,
}: {
  label: string;
  value: string;
  variant: "blue" | "indigo";
}) {
  const style =
    variant === "blue"
      ? "bg-blue-50 text-blue-900"
      : "bg-indigo-50 text-indigo-900";

  return (
    <div className={`rounded-xl px-6 py-4 text-center ${style}`}>
      <div className="text-sm font-medium">{label}</div>
      <div className="text-3xl font-bold">{value}</div>
    </div>
  );
}

function ListCard({
  title,
  items,
  variant,
}: {
  title: string;
  items: string[];
  variant: "positive" | "warning" | "neutral";
}) {
  const styles = {
    positive: "border-green-200 bg-green-50",
    warning: "border-amber-200 bg-amber-50",
    neutral: "border-slate-200 bg-slate-50",
  };

  return (
    <div className={`rounded-xl border p-5 ${styles[variant]}`}>
      <h3 className="font-semibold text-slate-900">{title}</h3>

      {items.length ? (
        <ul className="mt-3 space-y-2 text-sm text-slate-700">
          {items.map((item) => (
            <li key={item} className="flex gap-2">
              <span>•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-slate-600">
          Nessuna informazione disponibile
        </p>
      )}
    </div>
  );
}

function translateImportance(
  importance: QualityImportance,
): string {
  if (importance === "high") return "alta";
  if (importance === "medium") return "media";
  return "bassa";
}