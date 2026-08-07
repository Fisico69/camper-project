"use client";

import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Trash2,
} from "lucide-react";

import type {
  CamperChecks,
  CamperRecord,
  CamperStatus,
} from "@/types/camperRecord";

type Props = {
  camper: CamperRecord;
  onChange: (
    id: string,
    changes: Partial<CamperRecord>,
  ) => void;
  onDelete: (id: string) => void;
};

const CHECKS: {
  key: keyof CamperChecks;
  label: string;
}[] = [
  {
    key: "maintenanceHistory",
    label: "Storico manutenzione",
  },
  {
    key: "maintenanceInvoices",
    label: "Fatture manutenzione",
  },
  {
    key: "timingBelt",
    label: "Distribuzione",
  },
  {
    key: "infiltrationTest",
    label: "Test infiltrazioni",
  },
  {
    key: "tiresDot",
    label: "DOT pneumatici",
  },
  {
    key: "batteries",
    label: "Batterie",
  },
  {
    key: "ownersNumber",
    label: "Numero proprietari",
  },
];

const STATUS_LABELS: Record<
  CamperStatus,
  string
> = {
  da_valutare: "Da valutare",
  contattato: "Contattato",
  documenti_ricevuti: "Documenti ricevuti",
  visitato: "Visitato",
  finalista: "Finalista",
  scartato: "Scartato",
};

export default function HistoryCard({
  camper,
  onChange,
  onDelete,
}: Props) {
  const checks = camper.checks ?? {};

  const completed = CHECKS.filter(
    ({ key }) => checks[key],
  ).length;

  const status =
    camper.status ?? "da_valutare";

  function toggleCheck(
    key: keyof CamperChecks,
  ) {
    onChange(camper.id, {
      checks: {
        ...checks,
        [key]: !checks[key],
      },
    });
  }

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            {camper.analysis.brand ??
              "Camper"}
          </div>

          <h2 className="mt-1 text-2xl font-bold text-slate-950">
            {camper.analysis.model ??
              camper.title}
          </h2>

          <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
            <span>
              {camper.analysis.year ??
                "Anno n.d."}
            </span>

            <span>
              {camper.analysis.kilometers
                ? `${camper.analysis.kilometers.toLocaleString(
                    "it-IT",
                  )} km`
                : "Km n.d."}
            </span>

            <span className="font-semibold text-slate-900">
              {camper.analysis.price
                ? `${camper.analysis.price.toLocaleString(
                    "it-IT",
                  )} €`
                : "Prezzo n.d."}
            </span>
          </div>
        </div>

        <div className="flex gap-3">
          <div className="rounded-xl bg-slate-950 px-5 py-3 text-center text-white">
            <div className="text-2xl font-bold">
              {camper.evaluation.score}
            </div>
            <div className="text-xs text-slate-300">
              /100
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 px-5 py-3 text-center">
            <div className="text-2xl font-bold text-slate-900">
              {completed}/7
            </div>
            <div className="text-xs text-slate-500">
              verifiche
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Stato
        </label>

        <select
          value={status}
          onChange={(event) =>
            onChange(camper.id, {
              status:
                event.target
                  .value as CamperStatus,
            })
          }
          className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm sm:w-auto"
        >
          {Object.entries(
            STATUS_LABELS,
          ).map(([value, label]) => (
            <option
              key={value}
              value={value}
            >
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6">
        <div className="mb-3 text-sm font-semibold text-slate-900">
          Verifiche
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {CHECKS.map(({ key, label }) => {
            const checked = Boolean(
              checks[key],
            );

            return (
              <button
                key={key}
                type="button"
                onClick={() =>
                  toggleCheck(key)
                }
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-left text-sm transition hover:bg-slate-50"
              >
                {checked ? (
                  <CheckCircle2
                    size={17}
                    className="text-emerald-600"
                  />
                ) : (
                  <Circle
                    size={17}
                    className="text-slate-400"
                  />
                )}

                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        <label className="text-sm font-semibold text-slate-900">
          Note
        </label>

        <textarea
          value={camper.notes ?? ""}
          onChange={(event) =>
            onChange(camper.id, {
              notes: event.target.value,
            })
          }
          placeholder="Es. venditore contattato, documenti promessi, anomalie rilevate..."
          className="mt-2 min-h-24 w-full rounded-lg border border-slate-200 p-3 text-sm"
        />
      </div>

      <div className="mt-4">
        <label className="text-sm font-semibold text-slate-900">
          Prezzo trattato
        </label>

        <input
          type="number"
          value={
            camper.negotiatedPrice ?? ""
          }
          onChange={(event) =>
            onChange(camper.id, {
              negotiatedPrice:
                event.target.value
                  ? Number(
                      event.target.value,
                    )
                  : undefined,
            })
          }
          placeholder="Es. 34000"
          className="mt-2 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm sm:w-48"
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
        {camper.sourceUrl && (
          <a
            href={camper.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50"
          >
            <ExternalLink size={16} />
            Annuncio
          </a>
        )}

        <button
          type="button"
          onClick={() => {
            if (
              window.confirm(
                "Eliminare questo camper dallo storico?",
              )
            ) {
              onDelete(camper.id);
            }
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
        >
          <Trash2 size={16} />
          Elimina
        </button>
      </div>
    </article>
  );
}
