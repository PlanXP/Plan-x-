'use client'

import { ChevronDown, Star } from 'lucide-react'
import type { Compound } from '@/lib/compounds'
import { hexToRgba } from '@/lib/compounds'
import { haptic } from '@/lib/feedback'

interface CompoundCardProps {
  compound: Compound
  index: number
  isOpen: boolean
  onToggle: (name: string) => void
  isVisited?: boolean
}

export function CompoundCard({ compound, index, isOpen, onToggle, isVisited }: CompoundCardProps) {
  const c = compound

  return (
    <div
      className={`bg-[var(--surface)] border rounded-xl overflow-hidden transition-colors duration-300 animate-fade-up ${
        isOpen ? 'border-[var(--border2)]' : 'border-[var(--border)]'
      }`}
      style={{ 
        animationDelay: `${index * 0.04}s`,
        borderLeftWidth: isVisited && !isOpen ? '3px' : undefined,
        borderLeftColor: isVisited && !isOpen ? 'var(--teal)' : undefined,
      }}
    >
      {/* Trigger Button */}
      <button
        className="w-full text-left no-select"
        onClick={() => { onToggle(c.name); haptic('light') }}
        aria-expanded={isOpen}
      >
        <div className={`flex items-center px-4 py-3.5 gap-3 transition-colors ${isOpen ? 'bg-[rgba(27,158,142,0.06)]' : ''}`}>
          {/* Color dot */}
          <div
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{
              backgroundColor: c.color,
              boxShadow: `0 0 6px ${c.color}`,
            }}
          />
          
          {/* Text */}
          <div className="flex-1 min-w-0">
            <span className="font-serif text-lg font-bold text-[var(--white)] block leading-tight">
              {c.name}
            </span>
            <span className="text-[11px] text-[var(--silver)] block mt-0.5 truncate">
              {c.sub}
            </span>
          </div>
          
          {/* Dose badge */}
          <div className="shrink-0">
            <span
              className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full"
              style={{
                backgroundColor: hexToRgba(c.color, 0.35),
                color: 'var(--white)',
                textShadow: 'none',
                border: `1px solid ${hexToRgba(c.color, 0.6)}`,
              }}
            >
              {c.dose}
            </span>
          </div>
          
          {/* Chevron */}
          <ChevronDown
            className={`w-[18px] h-[18px] text-[var(--muted)] shrink-0 transition-all duration-300 ${
              isOpen ? 'rotate-180 text-[var(--teal)]' : ''
            }`}
          />
        </div>
      </button>
      
      {/* Accordion Body */}
      <div
        className="grid transition-all duration-350"
        style={{
          gridTemplateRows: isOpen ? '1fr' : '0fr',
        }}
      >
        <div className="overflow-hidden">
          <div className="px-4 pb-5 border-t border-[var(--border)]">
            {/* Category Pill */}
            <div
              className="inline-block mt-3.5 mb-2.5 font-mono text-[9px] tracking-[0.14em] uppercase px-2.5 py-1 rounded-full"
              style={{
                backgroundColor: hexToRgba(c.color, 0.08),
                color: 'var(--white)',
                border: `1px solid ${hexToRgba(c.color, 0.5)}`,
                letterSpacing: '0.14em',
              }}
            >
              {c.category}
            </div>
            
            {/* Tagline */}
            <div className="text-[14px] leading-relaxed text-[var(--white)] font-medium italic mb-4 pl-3 border-l-2 border-[var(--teal-dim)]">
              {c.tagline}
            </div>
            
            {/* Bento Grid */}
            <div className="flex flex-col gap-2.5">
              {/* Mechanism Card */}
              <BentoCard label="HOW IT WORKS" goal={c.whatGoal} goalColor={c.color}>
                <p className="text-[13.5px] leading-relaxed text-[var(--white)]" style={{ overflowWrap: "break-word" }}>
                  {c.mechanism}
                </p>
              </BentoCard>
              
              {/* Benefits Card */}
              <BentoCard label="KEY BENEFITS" goal={c.benefitsGoal} goalColor={c.color}>
                <ul className="flex flex-col gap-1.5">
                  {c.benefits.map((b, i) => (
                    <li
                      key={i}
                      className={`text-[13px] leading-snug pl-4 relative ${
                        b.gold ? 'text-[var(--white)] font-medium' : 'text-[var(--white)]'
                      }`}
                    >
                      {b.gold ? (
                        <Star className="absolute left-0 top-0.5 w-2.5 h-2.5 text-[var(--gold)] fill-[var(--gold)]" />
                      ) : (
                        <span className="absolute left-0 text-[var(--teal)] text-[12px]">—</span>
                      )}
                      {b.text}
                    </li>
                  ))}
                </ul>
              </BentoCard>
              
              {/* Dosage Card */}
              <BentoCard label="DOSAGE & PROTOCOL" goal={c.dosageGoal} goalColor={c.color}>
                <div className="flex flex-col">
                  {c.dosage.map(([key, val], i) => {
                    const isHighlight = key.toLowerCase().includes('draw') || key.toLowerCase().includes('reconstitution')
                    return (
                      <div
                        key={i}
                        className={`flex items-baseline gap-2 py-2 ${
                          i < c.dosage.length - 1 ? 'border-b border-[var(--border)]' : ''
                        }`}
                      >
                        <span className="font-mono text-[11px] font-bold text-[var(--white)] shrink-0" style={{ minWidth: "clamp(70px, 26vw, 100px)" }}>
                          {key}
                        </span>
                        <span className={`text-[13px] leading-snug ${
                          isHighlight ? 'text-[var(--accent)] font-semibold font-mono text-[12px]' : 'text-[var(--white)]'
                        }`}>
                          {val}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </BentoCard>
              
              {/* Stack Card */}
              <BentoCard
                label="BEST COMBINATIONS"
                goal={c.stackGoal}
                goalColor={c.stackColor}
              >
                <p className="text-[13.5px] leading-relaxed text-[var(--white)]" style={{ overflowWrap: "break-word" }}>
                  {c.stack.split(/(\+|—)/).map((part, i) => {
                    if (part === '+' || part === '—') {
                      return <strong key={i} className="text-[var(--white)]">{part}</strong>
                    }
                    return part
                  })}
                </p>
                {c.avoid && (
                  <div className="mt-2.5 p-2.5 bg-[rgba(224,82,82,0.08)] border border-[rgba(224,82,82,0.2)] rounded-lg text-[12px] text-[#E08888] leading-snug">
                    <strong className="text-[var(--danger)]">Avoid:</strong> {c.avoid}
                  </div>
                )}
              </BentoCard>
            </div>
            
            {/* Footer */}
            <div className="mt-3.5 pt-3 border-t border-[var(--border)] flex gap-4 flex-wrap">
              <span className="font-mono text-[10px] text-[var(--silver)]">
                CAS <span className="text-[var(--white)]">{c.cas}</span>
              </span>
              <span className="font-mono text-[10px] text-[var(--silver)]">
                Purity <span className="text-[var(--white)]">99%</span>
              </span>
              <span className="font-mono text-[10px] text-[var(--silver)]">
                Dose <span className="text-[var(--white)]">{c.dose}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function BentoCard({
  label,
  goal,
  goalColor,
  children,
}: {
  label: string
  goal: string
  goalColor: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-[var(--bg3)] border border-[var(--border)] rounded-lg overflow-hidden">
      <div
        className="flex items-center justify-between px-3 py-2 border-b border-[var(--border)]"
        style={{ background: 'var(--text-04)' }}
      >
        <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--white)] font-bold">
          {label}
        </span>
        <span
          className="font-mono text-[8.5px] font-bold tracking-wider px-2 py-0.5 rounded-full text-[var(--white)] whitespace-nowrap"
          style={{
            backgroundColor: hexToRgba(goalColor, 0.15),
            border: `1px solid ${hexToRgba(goalColor, 0.5)}`,
            color: 'var(--white)',
          }}
        >
          {goal}
        </span>
      </div>
      <div className="px-3 pb-3.5">{children}</div>
    </div>
  )
}
