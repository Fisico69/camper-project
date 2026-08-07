"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

import { loadCampers } from "@/storage/localStorage";
import type {
  CamperChecks,
  CamperRecord,
} from "@/types/camperRecord";

const CHECK_KEYS: (keyof CamperChecks)[] = [
  "maintenanceHistory",
  "maintenanceInvoices",
  "timingBelt",
  "infiltrationTest",
  "tiresDot",
  "batteries",
  "ownersNumber",
];

export default function ComparePage() {
  const [campers, setCampers] =
    useState<CamperRecord[]>([]);

  useEffect(() => {
    const params =
      new URLSearchParams(
        window.location.search,
      );

    const ids = (
      params.get("ids") ?? ""
    )
      .split(",")
      .filter(Boolean);

    const all = loadCampers();

    setCampers(
      ids
        .map((id) =>
          all.find(
            (camper) =>
              camper.id === id,
          ),
        )
        .filter(
          (
            camper,
          ): camper is CamperRecord =>
            Boolean(camper),
        ),
    );
  }, []);

  if (campers.length < 2) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-12">
        <div className="mx-auto max-w-5xl">

          <a
            href="/archive"
            className="inline-flex items-center gap-2 text-sm font-semibold"
          >
            <ArrowLeft size={16} />
            Torna allo storico
          </a>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            Seleziona almeno due camper
            dallo storico.
          </div>

        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">

        <a
          href="/archive"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700"
        >
          <ArrowLeft size={16} />
          Storico
        </a>

        <div className="mt-5 mb-8">

          <h1 className="text-4xl font-bold text-slate-950">
            Confronto camper
          </h1>

          <p className="mt-2 text-slate-600">
            Confronta dati, punteggio e stato
            delle verifiche.
          </p>

        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">

          <table className="w-full min-w-[850px] border-collapse text-sm">

            <thead>
              <tr className="border-b border-slate-200">

                <th className="w-44 p-4 text-left font-semibold text-slate-500">
                  Dato
                </th>

                {campers.map((camper) => (
                  <th
                    key={camper.id}
                    className="min-w-56 p-5 text-left"
                  >
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {camper.analysis.brand ??
                        "Camper"}
                    </div>

                    <div className="mt-1 text-xl font-bold text-slate-950">
                      {camper.analysis.model ??
                        camper.title}
                    </div>
                  </th>
                ))}

              </tr>
            </thead>

            <tbody>

              <CompareRow
                label="Punteggio"
                values={campers.map(
                  (camper) =>
                    `${camper.evaluation.score}/100`,
                )}
                strong
              />

              <CompareRow
                label="Prezzo"
                values={campers.map(
                  (camper) =>
                    camper.analysis.price
                      ? `${camper.analysis.price.toLocaleString(
                          "it-IT",
                        )} €`
                      : "—",
                )}
                strong
              />

              <CompareRow
                label="Prezzo trattato"
                values={campers.map(
                  (camper) =>
                    camper.negotiatedPrice
                      ? `${camper.negotiatedPrice.toLocaleString(
                          "it-IT",
                        )} €`
                      : "—",
                )}
              />

              <CompareRow
                label="Anno"
                values={campers.map(
                  (camper) =>
                    camper.analysis.year
                      ? String(
                          camper.analysis.year,
                        )
                      : "—",
                )}
              />

              <CompareRow
                label="Chilometri"
                values={campers.map(
                  (camper) =>
                    camper.analysis.kilometers
                      ? `${camper.analysis.kilometers.toLocaleString(
                          "it-IT",
                        )} km`
                      : "—",
                )}
              />

              <CompareRow
                label="Classe Euro"
                values={campers.map(
                  (camper) =>
                    camper.analysis.euroClass ??
                    "—",
                )}
              />

              <CompareRow
                label="Posti viaggio"
                values={campers.map(
                  (camper) =>
                    camper.analysis.travelSeats
                      ? String(
                          camper.analysis
                            .travelSeats,
                        )
                      : "—",
                )}
              />

              <CompareRow
                label="Posti letto"
                values={campers.map(
                  (camper) =>
                    camper.analysis.beds
                      ? String(
                          camper.analysis.beds,
                        )
                      : "—",
                )}
              />

              <CompareRow
                label="Stato"
                values={campers.map(
                  (camper) =>
                    formatStatus(
                      camper.status,
                    ),
                )}
              />

              <tr className="border-t border-slate-200 bg-slate-50">

                <td className="p-4 font-semibold text-slate-700">
                  Verifiche
                </td>

                {campers.map((camper) => {
                  const completed =
                    countChecks(camper);

                  return (
                    <td
                      key={camper.id}
                      className="p-4"
                    >
                      <div className="flex items-center gap-2 font-bold">
                        <CheckCircle2
                          size={17}
                          className="text-emerald-600"
                        />

                        {completed}/7
                      </div>
                    </td>
                  );
                })}

              </tr>

              <CompareRow
                label="Accessori"
                values={campers.map(
                  (camper) =>
                    `${camper.analysis.accessories.length} rilevati`,
                )}
              />

            </tbody>
          </table>

        </div>

      </div>
    </main>
  );
}

function CompareRow({
  label,
  values,
  strong = false,
}: {
  label: string;
  values: string[];
  strong?: boolean;
}) {
  return (
    <tr className="border-t border-slate-100">

      <td className="p-4 font-semibold text-slate-600">
        {label}
      </td>

      {values.map((value, index) => (
        <td
          key={`${label}-${index}`}
          className={
            strong
              ? "p-4 text-lg font-bold text-slate-950"
              : "p-4 text-slate-700"
          }
        >
          {value}
        </td>
      ))}

    </tr>
  );
}

function countChecks(
  camper: CamperRecord,
) {
  return CHECK_KEYS.filter(
    (key) => camper.checks?.[key],
  ).length;
}

function formatStatus(
  status: CamperRecord["status"],
) {
  switch (status) {
    case "contattato":
      return "Contattato";

    case "documenti_ricevuti":
      return "Documenti ricevuti";

    case "visitato":
      return "Visitato";

    case "finalista":
      return "Finalista";

    case "scartato":
      return "Scartato";

    default:
      return "Da valutare";
  }
}
