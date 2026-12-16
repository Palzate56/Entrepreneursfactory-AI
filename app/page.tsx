import Link from "next/link";
import { ArrowRight, Sparkles, LayoutGrid } from "lucide-react";
import { Cards } from "./workspace";
export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="wrap">
          <div>
            <span className="pill">
              <Sparkles size={16} /> Imagine. Create. Build. Grow.
            </span>
            <h1>
              From an idea to
              <br />a <span>real business.</span>
            </h1>
            <p>
              Explore ideas, shape your brand, and plan your first sale with
              guided tools built for entrepreneurs.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Link className="btn" href="/idea-lab">
                Get started <ArrowRight />
              </Link>
              <Link className="btn secondary" href="#tools">
                <LayoutGrid /> Explore tools
              </Link>
            </div>
          </div>
          <div className="art" aria-hidden="true" />
        </div>
      </section>
      <section className="wrap section" id="tools">
        <h2>Explore your tools</h2>
        <p>Choose where to start based on what your business needs today.</p>
        <Cards />
      </section>
    </main>
  );
}
