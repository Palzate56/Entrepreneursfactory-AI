"use client";
import { createContext, useContext, useState, useEffect } from "react";

const Language = createContext(false);
export function useSpanish() {
  return useContext(Language);
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [es, setEs] = useState(false);
  useEffect(() => {
    try {
      if (localStorage.getItem("ef-language") === "es")
        queueMicrotask(() => setEs(true));
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = es ? "es" : "en";
  }, [es]);
  return (
    <Language.Provider value={es}>
      <Switch.Provider value={setEs}>{children}</Switch.Provider>
    </Language.Provider>
  );
}
const Switch = createContext<(value: boolean) => void>(() => {});
export function LanguagePicker() {
  const es = useSpanish();
  const change = useContext(Switch);
  return (
    <select
      className="rounded-lg border border-violet-200 p-2 text-sm"
      aria-label="Language / Idioma"
      value={es ? "es" : "en"}
      onChange={(e) => {
        const value = e.target.value;
        change(value === "es");
        try {
          localStorage.setItem("ef-language", value);
        } catch {}
      }}
    >
      <option lang="en" value="en">
        English
      </option>
      <option lang="es" value="es">
        Español
      </option>
    </select>
  );
}
export function Motto() {
  return useSpanish()
    ? "Imagina. Crea. Construye. Crece."
    : "Imagine. Create. Build. Grow.";
}
