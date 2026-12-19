"use client";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { db, type Project } from "./projects";

export function Coach({
  project,
  section,
}: {
  project: Project;
  section: string;
}) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  async function review() {
    setBusy(true);
    setError("");
    try {
      const token = (await db?.auth.getSession())?.data.session?.access_token;
      if (!token) {
        setError("Sign in again to request feedback.");
        return;
      }
      const query = new URLSearchParams({
        project: project.id,
        revision: project.revision,
        section,
      });
      const response = await fetch("/api/coach?" + query, {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
      });
      const { message } = await response.json();
      if (response.ok) setFeedback(message);
      else setError(message);
    } catch {
      setError("Unable to reach the coach. Check your connection.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <aside className="panel mt-6 bg-violet-50/60" aria-label="AI coach">
      <h3 className="flex items-center gap-2 font-semibold text-violet-800">
        <Sparkles size={19} /> AI coach · Private beta
      </h3>
      <p className="my-3 text-sm">
        Requesting feedback sends this worksheet’s three saved answers to
        OpenAI. Leave out sensitive information. Five requests per day,
        including failed AI attempts.
      </p>
      <button type="button" className="btn" disabled={busy} onClick={review}>
        {busy ? "Reviewing your answers…" : "Get AI feedback"}
      </button>
      <div role="status" className="whitespace-pre-wrap break-words">
        {feedback && (
          <>
            <div className="mt-4">{feedback}</div>
            <p className="mt-3 text-sm">
              Check suggestions before acting. Copy anything you want to keep
              before editing or leaving.
            </p>
          </>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-3">
          {error}
        </p>
      )}
    </aside>
  );
}
