"use client";

import { FormEvent, useState } from "react";
import {
  CamperAnalysis,
  parseCamperListing,
} from "@/features/parser/parser";
import {
  CamperEvaluation,
  evaluateCamper,
} from "@/features/knowledge/evaluate";

export default function Home() {
  const [listing, setListing] = useState("");
  const [analysis, setAnalysis] = useState<CamperAnalysis | null>(null);
  const [evaluation, setEvaluation] =
    useState<CamperEvaluation | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!listing.trim()) {
      return;
    }

    const parsed = parseCamperListing(listing);
    const evaluated = evaluateCamper(parsed);

    setAnalysis(parsed);
    setEvaluation(evaluated);
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-16">
      <div className="mx-auto max-w-4xl">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-slate-900">
            Camper Project
          </h1>

          <p className="mt-4 text-lg text-slate-600">
            Analizza un annuncio di camper usato.
          </p>
        </header>

        <form onSubmit={handleSubmit}>
          <textarea
            value={listing}
            onChange={(event) => setListing(event.target.value)}
            className="h-64 w-full rounded-xl border border-slate-300 bg-white p-4 text-slate-900 shadow-sm"
            placeholder="Incolla qui l'annuncio del camper..."
          />

          <button
            type="submit"
            className="mt-5 w-full rounded-xl bg-blue-600 py-4 font-semibold text-white hover:bg-blue-700"
          >
            Analizza annuncio
          </button>
        </form>

        {analysis && evaluation && (
          <>
            <section className="mt-10 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-6 text-2xl font-bold text-slate-900">
                Dati rilevati
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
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

                <Result label="Classe Euro" value={analysis.euroClass} />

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
                  Accessori rilevati
                </h3>

                <p className="mt-2 text-slate-600">
                  {analysis.accessories.length
                    ? analysis.accessories.join(", ")
                    : "Nessun accessorio rilevato"}
                </p>
              </div>
            </section>

            <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Valutazione
                  </h2>

                  <p className="mt-1 text-slate-600">
                    Analisi indicativa basata sui dati disponibili.
                  </p>
                </div>

                <div className="rounded-xl bg-blue-50 px-6 py-4 text-center">
                  <div className="text-sm font-medium text-blue-700">
                    Punteggio
                  </div>

                  <div className="text-3xl font-bold text-blue-900">
                    {evaluation.score}/100
                  </div>

                  <div className="mt-1 text-sm font-semibold text-blue-700">
                    {evaluation.rating}
                  </div>
                </div>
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

              {evaluation.missingInformation.length > 0 && (
                <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5">
                  <h3 className="font-semibold text-red-900">
                    Informazioni mancanti
                  </h3>

                  <ul className="mt-3 space-y-2 text-sm text-red-800">
                    {evaluation.missingInformation.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span>•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <ListCard
                  title="Punti favorevoli"
                  items={evaluation.strengths}
                  emptyText="Nessun punto favorevole rilevato"
                  variant="positive"
                />

                <ListCard
                  title="Avvertenze"
                  items={evaluation.warnings}
                  emptyText="Nessuna avvertenza rilevata"
                  variant="warning"
                />

                <ListCard
                  title="Controlli consigliati"
                  items={evaluation.checks}
                  emptyText="Nessun controllo specifico"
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

function ListCard({
  title,
  items,
  emptyText,
  variant,
}: {
  title: string;
  items: string[];
  emptyText: string;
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
          {emptyText}
        </p>
      )}
    </div>
  );
}