import type { AiEvaluation } from "@/types/aiEvaluation";

type Props = {
  evaluation: AiEvaluation;
};

export default function AiEvaluationCard({
  evaluation,
}: Props) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

      <div className="flex items-center justify-between">

        <div>

          <h2 className="text-2xl font-bold text-slate-900">
            ⭐ Valutazione AI
          </h2>

          <p className="mt-2 text-slate-600">
            {evaluation.summary}
          </p>

        </div>

        <div className="rounded-xl bg-blue-50 px-6 py-4 text-center">

          <div className="text-sm text-slate-600">
            Punteggio
          </div>

          <div className="text-4xl font-bold text-blue-700">
            {evaluation.score}
          </div>

          <div className="text-sm text-slate-500">
            /100
          </div>

        </div>

      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">

        <Card
          title="✅ Punti di forza"
          color="green"
          items={evaluation.strengths}
        />

        <Card
          title="⚠ Criticità"
          color="amber"
          items={evaluation.weaknesses}
        />

        <Card
          title="🔍 Rischi"
          color="red"
          items={evaluation.risks}
        />

        <Card
          title="❓ Domande al venditore"
          color="blue"
          items={evaluation.questions}
        />

      </div>

      <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-5">

        <h3 className="font-semibold text-slate-900">
          💰 Valutazione del prezzo
        </h3>

        <p className="mt-2 text-slate-700">
          {evaluation.priceOpinion}
        </p>

      </div>

      <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">

        <h3 className="font-semibold text-emerald-900">
          ✔ Giudizio finale
        </h3>

        <p className="mt-2 text-emerald-800">
          {evaluation.recommendation}
        </p>

      </div>

    </section>
  );
}

function Card({
  title,
  items,
  color,
}: {
  title: string;
  items: string[];
  color: "green" | "amber" | "red" | "blue";
}) {

  const colors = {
    green: "border-green-200 bg-green-50",
    amber: "border-amber-200 bg-amber-50",
    red: "border-red-200 bg-red-50",
    blue: "border-blue-200 bg-blue-50",
  };

  return (
    <div
      className={`rounded-xl border p-5 ${colors[color]}`}
    >

      <h3 className="font-semibold">
        {title}
      </h3>

      {items.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">
          Nessuna informazione.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">

          {items.map((item) => (
            <li
              key={item}
              className="flex gap-2 text-sm text-slate-700"
            >
              <span>•</span>

              <span>{item}</span>

            </li>
          ))}

        </ul>
      )}

    </div>
  );
}