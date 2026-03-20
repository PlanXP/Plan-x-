'use client'

export function Footer() {
  return (
    <footer className="bg-[var(--bg2)] border-t border-[var(--border)] py-7 px-5 safe-area-bottom">
      {/* Main footer content */}
      <div className="text-center mb-5">
        <p className="font-mono text-[10px] text-[var(--muted)] tracking-wide leading-relaxed">
          <strong className="text-[var(--silver)]">PlanX Peptides</strong> · Research Portal
        </p>
        <p className="font-mono text-[10px] text-[var(--muted)] tracking-wide leading-relaxed mt-1">
          99% Purity Verified · All compounds for laboratory research purposes only
        </p>
      </div>
      
      {/* Manufacturer Mark — no border, clean text only */}
      <div className="mx-auto max-w-[260px] py-2.5 px-4">
        <p
          className="text-center font-bold uppercase tracking-[0.18em]"
          style={{
            fontFamily: "'SFMono-Regular', 'SF Mono', 'Roboto Mono', 'Consolas', monospace",
            fontSize: '0.75rem',
            color: 'rgba(190,50,50,0.65)',
          }}
        >
          NOT FOR HUMAN USE
        </p>
        <p
          className="text-center uppercase tracking-[0.14em] mt-0.5"
          style={{
            fontFamily: "'SFMono-Regular', 'SF Mono', 'Roboto Mono', 'Consolas', monospace",
            fontSize: '0.6rem',
            color: 'rgba(190,50,50,0.55)',
          }}
        >
          LABORATORY RESEARCH ONLY
        </p>
      </div>
      
      {/* Legal disclaimer */}
      <p className="font-mono text-[9px] text-[#3A4E60] mt-4 text-center leading-relaxed max-w-[320px] mx-auto">
        This document is for informational and research purposes only and does not constitute medical advice.
      </p>
    </footer>
  )
}
