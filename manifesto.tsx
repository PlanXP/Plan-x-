'use client'

export function Manifesto() {
  return (
    <section className="relative border-b border-[var(--border)] px-5 py-9 overflow-hidden" style={{ background: "var(--bg2)" }}>
      {/* Left accent bar */}
      <div className="absolute left-0 top-0 w-[3px] h-full bg-gradient-to-b from-[var(--teal)] to-[var(--teal-dim)]" />
      
      <div className="font-mono text-[10px] text-[var(--teal)] tracking-[0.18em] uppercase mb-3">
        THE PLANX PHILOSOPHY
      </div>
      
      <h1 className="font-serif text-[32px] font-bold text-[var(--white)] leading-tight mb-1.5">
        PlanX<br />
        <em className="text-[var(--accent)] italic">Philosophy</em>
      </h1>
      
      <div className="w-[60px] h-0.5 bg-[var(--teal)] my-4 mb-5" />
      
      <div className="space-y-4 text-[15px] leading-relaxed text-[var(--silver)]">
        <p>
          <em className="text-[var(--silver)] italic">{"\"PlanX Peptides\" is a designation—a brand name—but names are superficial. They are the shallow water."}</em>{' '}
          <strong className="text-[var(--white)] font-semibold">The PlanX Philosophy is the deep end.</strong>
        </p>

        <p>
          {"Most individuals seek \"top sellers.\" They default to what the majority consumes because they have been conditioned to find safety in the middle of the herd. But the middle of the herd is where you find the average—the \"Standard of Care.\" This is a framework shackled by political optics and bureaucratic red tape. These systems are not designed to achieve "}
          <strong className="text-[var(--white)] font-semibold">biological optimization</strong>
          {"; they are designed to keep you \"within range\"—maintaining a manageable baseline rather than helping you thrive."}
        </p>

        <p>
          {"History has proven that the herd is often led to a cliff. In the 1970s, the global medical establishment pushed the \"Low Fat,\" high-carbohydrate food pyramid as the absolute clinical standard. By instructing the world to replace essential lipids with processed sugars, they triggered a "}
          <strong className="text-[var(--white)] font-semibold">50-year epidemic of obesity and metabolic syndrome.</strong>
        </p>

        <p>
          {"The individuals who thrived were those who scrutinized the "}
          <strong className="text-[var(--white)] font-semibold">raw clinical data</strong>
          {", performed their own due diligence, and realized the establishment was 40 years behind the science. At PlanX, we do not curate our catalog for profit margins or popularity. We focus exclusively on compounds that possess the "}
          <strong className="text-[var(--white)] font-semibold">biological leverage</strong>
          {" to fundamentally rewrite your physiological and cognitive reality."}
        </p>

        <p>
          {"We operate at the precise intersection of "}
          <strong className="text-[var(--white)] font-semibold">raw clinical data</strong>
          {" and "}
          <strong className="text-[var(--white)] font-semibold">personal sovereignty.</strong>
          {" By providing 99% pure, Research-Only compounds, we provide the tools that mainstream medicine is either too slow to validate or too restricted to implement. To ensure your research remains at the cutting edge, you must move beyond the \"average\" approach of eyeballing dosages and instead prioritize "}
          <strong className="text-[var(--white)] font-semibold">total synergy.</strong>
          {" To eliminate the margin of error and ensure your experimental data reflects a high-fidelity response, we have integrated a suite of precision instruments: the "}
          <strong className="text-[var(--white)] font-semibold">Compound Stack Calculator</strong>
          {", "}
          <strong className="text-[var(--white)] font-semibold">The Kinetic-Core</strong>
          {", the "}
          <strong className="text-[var(--white)] font-semibold">Protocol Benchmarker</strong>
          {", the "}
          <strong className="text-[var(--white)] font-semibold">Reconstitution Calculator</strong>
          {", and the "}
          <strong className="text-[var(--white)] font-semibold">Bio-Identity Oracle.</strong>
          {" In the PlanX Realm, we don't guess; "}
          <strong className="text-[var(--white)] font-semibold">we calibrate.</strong>
        </p>
      </div>

      <div className="mt-6 p-4 bg-[var(--teal-glow)] border border-[var(--teal-dim)] rounded-xl text-[15px] leading-relaxed text-[var(--silver)]">
        <em>{"We did not come here to follow the herd. We came here to provide the map for those who have already left it."}</em>
        <br /><br />
        {"This is not just a guide; this is the "}
        <strong className="text-[var(--white)]">clinical protocol</strong>
        {" for those who refuse to be limited by the \"average.\""}
      </div>
    </section>
  )
}
