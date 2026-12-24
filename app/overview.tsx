import Link from "next/link";
import { CheckCircle2, Sparkles } from "lucide-react";
import { readFeedback } from "./feedback";
import { useSpanish } from "./language";
import type { Notes } from "./projects";
import { tools, spanishTools } from "./tools";

export function Overview({ notes, cloud }: { notes: Notes; cloud: boolean }) {
  const es = useSpanish();
  const milestones = (es ? spanishTools : tools).map((tool) => {
    const remaining = tool.questions.filter(
      (_, i) => !notes[tool.slug]?.[i]?.trim(),
    );
    return {
      ...tool,
      remaining,
      count: tool.questions.length - remaining.length,
      feedback: readFeedback(notes, tool.slug),
    };
  });
  const pending = milestones.filter((m) => m.remaining.length);
  const next = pending.find((m) => m.count) || pending[0];
  const total = milestones.reduce((sum, m) => sum + m.questions.length, 0);
  const answered = milestones.reduce((sum, m) => sum + m.count, 0);
  const advice = milestones
    .flatMap((m) =>
      m.feedback && !m.feedback.stale ? [{ ...m, feedback: m.feedback }] : [],
    )
    .sort((a, b) => Date.parse(b.feedback.date) - Date.parse(a.feedback.date));
  const review =
    milestones.find((m) => !m.remaining.length && m.feedback?.stale) ??
    milestones.find((m) => !m.remaining.length && !m.feedback);
  return (
    <>
      <div className="panel grid gap-6 md:grid-cols-2">
        <div>
          <strong>{es ? "Progreso del plan" : "Plan progress"}</strong>
          <div className="flex items-center gap-4 mt-4">
            <div
              className="progress-ring"
              style={{
                background: `conic-gradient(#6843df ${(answered / total) * 360}deg,#ede9fe 0)`,
              }}
            >
              <strong>{Math.round((answered / total) * 100)}%</strong>
            </div>
            <div>
              <b>
                {answered} / {total} {es ? "respuestas" : "questions answered"}
              </b>
              <div>
                {milestones.length - pending.length}{" "}
                {es ? "fichas completas" : "complete"} · {pending.length}{" "}
                {es ? "pendientes" : "pending"}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-5">
            {milestones.map((m) => (
              <Link className="milestone" key={m.slug} href={"/" + m.slug}>
                <span>{m.title}</span>
                {m.remaining.length ? (
                  <small>
                    {m.count}/{m.questions.length}
                  </small>
                ) : (
                  <CheckCircle2
                    size={18}
                    aria-label={es ? "Completa" : "Complete"}
                  />
                )}
              </Link>
            ))}
          </div>
        </div>
        <div className="rounded-2xl bg-violet-50 p-5 flex flex-col justify-center gap-4">
          <b className="text-violet-800">
            {es ? "Próxima acción" : "Next action"}
          </b>
          {next ? (
            <>
              <strong className="text-xl">{next.title}</strong>
              <div>{next.remaining[0]}</div>
              <Link
                className="btn self-start"
                href={
                  "/" +
                  next.slug +
                  "#answer-" +
                  next.questions.indexOf(next.remaining[0])
                }
              >
                {next.count
                  ? es
                    ? "Continuar ficha"
                    : "Continue worksheet"
                  : es
                    ? "Comenzar ficha"
                    : "Start worksheet"}
              </Link>
            </>
          ) : (
            <>
              <strong>
                {es
                  ? "¡Completaste las seis fichas!"
                  : "All six worksheets complete!"}
              </strong>
              <div>
                {es
                  ? "Revisa tu plan y elige una idea para probar con un cliente esta semana."
                  : "Review your plan and choose one idea to test with a customer this week."}
              </div>
              <button
                className="btn self-start"
                onClick={() => {
                  const plan =
                    document.querySelector<HTMLDetailsElement>(".plan-box");
                  if (plan) {
                    plan.open = true;
                    plan.querySelector("summary")?.focus();
                    plan.scrollIntoView();
                  }
                }}
              >
                {es ? "Revisar plan" : "Review plan"}
              </button>
            </>
          )}
        </div>
      </div>
      <section className="panel mt-6">
        <h3 className="flex items-center gap-2 font-bold text-violet-800">
          <Sparkles size={20} />
          {es ? "Recomendaciones de IA" : "AI recommendations"}
        </h3>
        {advice.map(({ slug, title, feedback }, i) => (
          <details
            className="mt-4 border-t border-violet-100 pt-3"
            key={slug}
            open={i === 0}
          >
            <summary className="cursor-pointer font-semibold">
              {title} ·{" "}
              {new Date(feedback.date).toLocaleDateString(es ? "es" : "en")}
            </summary>
            <div className="my-3 whitespace-pre-wrap wrap-anywhere">
              {feedback.text}
            </div>
            <Link className="underline" href={"/" + slug}>
              {es ? "Ver ficha" : "View worksheet"}
            </Link>
          </details>
        ))}
        {!advice.length && (
          <div className="mt-3">
            {es
              ? "Aquí aparecerán las recomendaciones guardadas para tus respuestas actuales."
              : "Saved feedback for your current answers will appear here."}
          </div>
        )}
        {cloud && process.env.NEXT_PUBLIC_SHOW_COACH === "true" && review && (
          <Link className="block mt-3 underline" href={"/" + review.slug}>
            {review.feedback
              ? es
                ? "Actualizar recomendaciones"
                : "Refresh feedback"
              : es
                ? "Consultar al asesor"
                : "Ask the coach"}{" "}
            · {review.title}
          </Link>
        )}
      </section>
    </>
  );
}
