import { useEffect, useEffectEvent, useRef, useState } from "react";

type Phase = "idle" | "dirty" | "saving" | "saved" | "failed" | "conflict";

export function useWorksheetSave(
  initial: string[],
  save: (values: string[]) => Promise<void>,
  paused: boolean,
) {
  const [draft, setDraft] = useState(initial);
  const [phase, setPhase] = useState<Phase>("idle");
  const inFlight = useRef(false);
  const edits = useRef(0);
  const [composing, setComposing] = useState(false);
  function change(index: number, value: string) {
    edits.current++;
    setDraft((old) => old.map((v, i) => (i === index ? value : v)));
    setPhase((old) => (old === "saving" || old === "conflict" ? old : "dirty"));
  }
  async function submit() {
    if (paused || composing || inFlight.current || phase === "conflict") return;
    const version = edits.current;
    inFlight.current = true;
    setPhase("saving");
    try {
      await save(draft.map((value) => value.trim()));
      // Never signal success for edits made after this request started.
      setPhase(version === edits.current ? "saved" : "dirty");
    } catch (error) {
      setPhase(
        error &&
          typeof error === "object" &&
          "code" in error &&
          error.code === "PGRST116"
          ? "conflict"
          : "failed",
      );
    } finally {
      inFlight.current = false;
    }
  }
  const autosave = useEffectEvent(() => {
    if (phase === "dirty") void submit();
  });
  useEffect(() => {
    if (phase !== "dirty" || paused || composing) return;
    const timer = window.setTimeout(() => autosave(), 1500);
    return () => window.clearTimeout(timer);
  }, [draft, phase, paused, composing]);
  return {
    phase,
    draft,
    change,
    submit,
    setComposing,
    dirty: phase !== "idle" && phase !== "saved",
  };
}
