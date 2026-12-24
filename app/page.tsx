"use client";
import { useSpanish } from "./language";
import Link from "next/link";
import { ArrowRight, Sparkles, LayoutGrid } from "lucide-react";
import { Cards } from "./workspace";
export default function Home() {
  const es = useSpanish();
  return (
    <main>
      <section className="hero">
        <div className="wrap">
          <div>
            <span className="pill">
              <Sparkles size={16} />{" "}
              {es
                ? "Imagina. Crea. Construye. Crece."
                : "Imagine. Create. Build. Grow."}
            </span>
            <h1>
              {es ? (
                <>
                  De una idea a<br /> un <span>negocio real.</span>
                </>
              ) : (
                <>
                  From an idea to
                  <br />a <span>real business.</span>
                </>
              )}
            </h1>
            <p>
              {es
                ? "Explora ideas, define tu marca y planifica tu primera venta con herramientas para emprendedores."
                : "Explore ideas, shape your brand, and plan your first sale with guided tools built for entrepreneurs."}
            </p>
            <div className="flex gap-3 flex-wrap">
              <Link className="btn" href="/idea-lab">
                {es ? "Empezar" : "Get started"} <ArrowRight />
              </Link>
              <Link className="btn secondary" href="#tools">
                <LayoutGrid /> {es ? "Ver herramientas" : "Explore tools"}
              </Link>
            </div>
          </div>
          <div className="art" aria-hidden="true" />
        </div>
      </section>
      <section className="wrap section" id="tools">
        <h2>{es ? "Explora tus herramientas" : "Explore your tools"}</h2>
        <p>
          {es
            ? "Elige por dónde empezar según las necesidades de tu negocio."
            : "Choose where to start based on what your business needs today."}
        </p>
        <Cards />
      </section>
    </main>
  );
}
