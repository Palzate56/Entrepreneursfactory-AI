"use client";
import { useRef, useState } from "react";
import { Download, Printer, BookOpen } from "lucide-react";
import { tools } from "./tools";
import { readFeedback } from "./feedback";
import type { Notes } from "./projects";

const headings = [
  "The opportunity",
  "Customers & pricing",
  "Sales strategy",
  "Brand identity",
  "Marketing strategy",
  "Offer & delivery",
];
function PlanPages({ notes, include }: { notes: Notes; include: boolean }) {
  const name = notes.settings?.[1] || "My business";
  const complete = tools.filter((t) =>
    t.questions.every((_, i) => notes[t.slug]?.[i]?.trim()),
  ).length;
  return (
    <article className="ef-plan">
      <div className="mast">
        ENTREPRENEURSFACTORY AI &nbsp; / &nbsp; BUSINESS PLAN
      </div>
      <h1>{name}</h1>
      <p className="meta">
        {new Date().toLocaleDateString()} · {complete} of {tools.length}{" "}
        sections complete {complete < tools.length ? "· Working draft" : ""}
      </p>
      {tools.map(({ slug, questions }, i) => {
        const feedback = readFeedback(notes, slug);
        return (
          <section key={slug}>
            <h2>
              <span>0{i + 1}</span> {headings[i]}
            </h2>
            {questions.map((q, j) => (
              <div className="answer" key={q}>
                <h3>{q}</h3>
                <p>{notes[slug]?.[j]?.trim() || <em>To be completed</em>}</p>
              </div>
            ))}
            {include && feedback && !feedback.stale && (
              <aside>
                <strong>
                  AI coaching · {new Date(feedback.date).toLocaleDateString()}
                </strong>
                <p>{feedback.text}</p>
              </aside>
            )}
          </section>
        );
      })}
      <div className="meta">
        Prepared with EntrepreneursFactory AI{" "}
        {include ? "· Verify AI suggestions before acting." : ""}
      </div>
    </article>
  );
}
const styles = `
.ef-plan{color:#222442;background:white;font:16px/1.6 system-ui,sans-serif;max-width:760px;margin:auto;padding:5%;overflow-wrap:anywhere}
.ef-plan .mast{border-top:5px solid #673dee;padding-top:20px;color:#5934cc;font-size:12px;letter-spacing:1.5px;font-weight:bold}
.ef-plan h1{font-size:36px;line-height:1.15;letter-spacing:-1px;margin:24px 0 8px;font-weight:750}
.ef-plan .meta,.ef-plan em{color:#64647b;font-size:14px}
.ef-plan section{margin:32px 0;border-top:1px solid #ddddee;padding-top:18px}
.ef-plan h2{font-size:23px;margin:0 0 18px;font-weight:bold;break-after:avoid}
.ef-plan h2 span{color:#673dee;margin-right:8px}
.ef-plan h3{font-weight:650;font-size:14px;margin:0;break-after:avoid;color:#424268}
.ef-plan p{white-space:pre-wrap;margin:4px 0 18px}
.ef-plan aside{background:#f6f4ff;border-left:3px solid #673dee;padding:14px 18px}
.ef-plan aside p{margin-bottom:0}
.ef-plan strong{font-size:14px;color:#5231b5}
@page{margin:17mm}
@media print{.ef-plan{padding:0;font-size:11pt}.ef-plan .answer,.ef-plan aside{break-inside:avoid}.ef-plan section+section{break-before:page}}
`;
export function BusinessPlan({ notes }: { notes: Notes }) {
  const pane = useRef<HTMLDivElement>(null);
  const [include, setInclude] = useState(true);
  const current = tools.filter(
    (t) => readFeedback(notes, t.slug)?.stale === false,
  ).length;
  const stale = tools.some((t) => readFeedback(notes, t.slug)?.stale);
  function download() {
    const body = pane.current?.innerHTML;
    if (!body) return;
    // React escaped the text in the rendered preview. No scripts or remote assets.
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Business plan</title><style>${styles}</style></head><body>${body}</body></html>`;
    const url = URL.createObjectURL(
      new Blob([html], { type: "text/html;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download =
      (notes.settings?.[1]?.replace(/[^\p{L}\p{N}]+/gu, "-") || "My") +
      "-business-plan.html";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  return (
    <details className="panel mt-6 mb-6 plan-box">
      <summary className="cursor-pointer font-semibold text-violet-800">
        <BookOpen className="inline mr-2" size={20} />
        Business plan · Preview & download
      </summary>
      <style>{styles}</style>
      <div className="mt-4 space-y-3">
        <p>
          All six worksheets in one document. Download a private copy for
          offline reading or choose Save as PDF in the print window.
        </p>
        {current > 0 && (
          <label className="flex gap-2 items-center">
            <input
              style={{ width: "auto", margin: 0 }}
              type="checkbox"
              checked={include}
              onChange={(e) => setInclude(e.target.checked)}
            />
            Include current AI feedback ({current})
          </label>
        )}
        {stale && <p>Feedback based on earlier answers is excluded.</p>}
        <div className="flex flex-wrap gap-3">
          <button className="btn" onClick={download}>
            <Download />
            Download HTML
          </button>
          <button className="btn secondary" onClick={() => window.print()}>
            <Printer />
            Print / Save PDF
          </button>
        </div>
      </div>
      <div ref={pane} className="plan-preview">
        <PlanPages notes={notes} include={include && current > 0} />
      </div>
    </details>
  );
}
