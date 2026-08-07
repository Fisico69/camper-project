"use client";

import { useEffect, useState } from "react";
import { Scale } from "lucide-react";

import HistoryCard from "@/components/history/HistoryCard";
import {
  deleteCamper,
  loadCampers,
  updateCamper,
} from "@/storage/localStorage";
import type { CamperRecord } from "@/types/camperRecord";

export default function ArchivePage() {
  const [campers, setCampers] =
    useState<CamperRecord[]>([]);

  const [selected, setSelected] =
    useState<string[]>([]);

  useEffect(() => {
    setCampers(loadCampers());
  }, []);

  function handleChange(
    id: string,
    changes: Partial<CamperRecord>,
  ) {
    setCampers(updateCamper(id, changes));
  }

  function handleDelete(id: string) {
    setCampers(deleteCamper(id));

    setSelected((current) =>
      current.filter(
        (selectedId) => selectedId !== id,
      ),
    );
  }

  function toggleSelection(id: string) {
    setSelected((current) => {
      if (current.includes(id)) {
        return current.filter(
          (selectedId) => selectedId !== id,
        );
      }

      if (current.length >= 4) {
        return current;
      }

      return [...current, id];
    });
  }

  function openComparison() {
    if (selected.length < 2) {
      return;
    }

    const ids = encodeURIComponent(
      selected.join(","),
    );

    window.location.href =
      `/compare?ids=${ids}`;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-5xl">

        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

          <div>
            <h1 className="text-4xl font-bold text-slate-950">
              Storico camper
            </h1>

            <p className="mt-2 text-slate-600">
              {campers.length} camper analizzati
            </p>
          </div>

          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              disabled={selected.length < 2}
              onClick={openComparison}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Scale size={16} />

              Confronta selezionati
              {selected.length > 0
                ? ` (${selected.length})`
                : ""}
            </button>

            <a
              href="/"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold"
            >
              + Nuova analisi
            </a>

          </div>
        </div>

        {campers.length === 0 ? (

          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">

            <div className="text-xl font-semibold">
              Nessun camper nello storico
            </div>

            <p className="mt-2 text-slate-500">
              Analizza un annuncio per iniziare.
            </p>

          </div>

        ) : (

          <div className="space-y-5">

            {campers.map((camper) => {
              const checked =
                selected.includes(camper.id);

              return (
                <div
                  key={camper.id}
                  className={
                    checked
                      ? "rounded-2xl ring-2 ring-slate-900 ring-offset-2"
                      : ""
                  }
                >

                  <label className="mb-2 inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">

                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        toggleSelection(
                          camper.id,
                        )
                      }
                      disabled={
                        !checked &&
                        selected.length >= 4
                      }
                      className="h-4 w-4"
                    />

                    Seleziona per confronto

                  </label>

                  <HistoryCard
                    camper={camper}
                    onChange={handleChange}
                    onDelete={handleDelete}
                  />

                </div>
              );
            })}

          </div>

        )}
      </div>
    </main>
  );
}
