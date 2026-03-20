'use client'

export function BeginnerManifesto() {
  return (
    <section className="relative border-b border-[var(--border)] px-5 py-9 overflow-hidden" style={{ background: "var(--bg2)" }}>
      <div className="absolute left-0 top-0 w-[3px] h-full bg-gradient-to-b from-[var(--teal)] to-[var(--teal-dim)]" />

      <div className="font-mono text-[10px] text-[var(--teal)] tracking-[0.18em] uppercase mb-3">
        WELCOME TO PLANX
      </div>

      <h1 className="font-serif text-[32px] font-bold text-[var(--white)] leading-tight mb-1.5">
        Wel<em className="text-[var(--accent)] italic">come.</em>
      </h1>

      <div className="w-[60px] h-0.5 bg-[var(--teal)] my-4 mb-5" />

      <div className="space-y-4 text-[15px] leading-relaxed text-[var(--silver)]">
        <p>
          <em className="text-[var(--silver)] italic">{"\"PlanX Peptides\" is our brand name, but the name is just the surface."}</em>{' '}
          {"What really matters is the "}
          <strong className="text-[var(--white)] font-semibold">PlanX Philosophy</strong>
          {": the belief that you should never have to settle for \"just okay.\""}
        </p>

        <p>
          {"Most people follow the crowd because it feels safe. They stick to the \"Standard of Care\"—the basic advice given by big institutions. However, these systems aren't designed to help you reach your full potential. They are designed to keep you \"within range.\" This means you aren't technically sick, but you aren't truly thriving either. We believe in moving past those basic baselines and helping you reach your "}
          <strong className="text-[var(--white)] font-semibold">peak.</strong>
        </p>

        <p>
          {"History shows us that the majority isn't always right. In the 1970s, the world was told that \"low fat\" was the only way to be healthy. Millions followed that advice, yet it led to a massive rise in health issues like "}
          <strong className="text-[var(--white)] font-semibold">obesity and diabetes.</strong>
          {" The people who stayed healthy were the ones who looked at the real data for themselves and realized the \"experts\" were decades behind the science."}
        </p>

        <p>
          {"At PlanX, we don't pick our products based on what is popular or trendy. We focus only on compounds that actually move the needle—the ones that have the power to truly improve how you "}
          <strong className="text-[var(--white)] font-semibold">feel and perform.</strong>
        </p>

        <p>
          {"We operate where hard science meets personal freedom. We provide 99% pure research tools that mainstream medicine is often too slow or too restricted to offer. To get real results, you have to move past \"guessing\" and start being precise. To eliminate mistakes and ensure your research is high-quality, we have built a suite of precision tools: the "}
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
        <em>{"We didn't come here to follow the crowd. We're here to provide the map for the people who have already left it behind."}</em>
        <br /><br />
        {"This isn't just a guide; it is a "}
        <strong className="text-[var(--white)]">professional protocol</strong>
        {" for those who refuse to be limited by \"average\" results."}
      </div>
    </section>
  )
}
