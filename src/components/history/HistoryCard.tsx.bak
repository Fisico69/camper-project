import type { CamperRecord } from "@/types/camperRecord";

type Props = {
  campers: CamperRecord[];
};

export default function HistoryCard({ campers }: Props) {
  if (campers.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-bold">
          Archivio
        </h2>

        <p className="mt-4 text-slate-500">
          Nessun camper analizzato.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="mb-6 text-xl font-bold">
        Archivio
      </h2>

      <div className="space-y-4">

        {campers.map((camper) => (

          <div
            key={camper.id}
            className="rounded-lg border p-4"
          >

            <div className="flex justify-between">

              <div>

                <div className="font-semibold">
                  {camper.analysis.brand} {camper.analysis.model}
                </div>

                <div className="text-sm text-slate-500">
                  {camper.analysis.year}
                </div>

              </div>

              <div className="text-right">

                <div className="font-bold">
                  ⭐ {camper.evaluation.score}/100
                </div>

                <div className="text-sm">
                  {camper.analysis.price?.toLocaleString("it-IT")} €
                </div>

              </div>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}
