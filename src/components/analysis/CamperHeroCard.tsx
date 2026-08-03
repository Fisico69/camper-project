import {
  CalendarDays,
  Gauge,
  MapPin,
  WalletCards,
} from "lucide-react";

import type { CamperAnalysis } from "@/features/parser/parser";

type Props = {
  analysis: CamperAnalysis;
  score: number;
};

export default function CamperHeroCard({
  analysis,
  score,
}: Props) {
  const status = getStatus(score);

  return (
    <section className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
            {analysis.brand ?? "Camper usato"}
          </p>

          <h2 className="mt-2 text-3xl font-bold text-slate-950 sm:text-4xl">
            {analysis.model ?? "Modello non rilevato"}
          </h2>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm text-slate-600">
            <HeroDetail
              icon={CalendarDays}
              value={
                analysis.year
                  ? String(analysis.year)
                  : "Anno non rilevato"
              }
            />

            <HeroDetail
              icon={Gauge}
              value={
                analysis.kilometers
                  ? `${analysis.kilometers.toLocaleString("it-IT")} km`
                  : "Km non rilevati"
              }
            />

            <HeroDetail
              icon={MapPin}
              value={
                analysis.lengthMeters
                  ? `${analysis.lengthMeters} m`
                  : "Lunghezza non rilevata"
              }
            />

            <HeroDetail
              icon={WalletCards}
              value={
                analysis.price
                  ? `${analysis.price.toLocaleString("it-IT")} €`
                  : "Prezzo non rilevato"
              }
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="min-w-32 rounded-2xl bg-slate-950 px-6 py-5 text-center text-white">
            <div className="text-4xl font-bold">
              {score}
            </div>

            <div className="mt-1 text-sm text-slate-300">
              /100
            </div>
          </div>

          <div
            className={`rounded-full border px-4 py-2 text-sm font-bold uppercase tracking-wide ${status.className}`}
          >
            {status.label}
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroDetail({
  icon: Icon,
  value,
}: {
  icon: typeof CalendarDays;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon
        size={17}
        strokeWidth={1.8}
        className="text-slate-500"
        aria-hidden="true"
      />

      <span>{value}</span>
    </div>
  );
}

function getStatus(score: number) {
  if (score >= 85) {
    return {
      label: "Consigliato",
      className:
        "border-emerald-200 bg-emerald-50 text-emerald-800",
    };
  }

  if (score >= 70) {
    return {
      label: "Da verificare",
      className:
        "border-amber-200 bg-amber-50 text-amber-800",
    };
  }

  return {
    label: "Sconsigliato",
    className:
      "border-red-200 bg-red-50 text-red-800",
  };
}
