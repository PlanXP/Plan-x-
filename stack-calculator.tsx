'use client'

import { useState, useMemo, useEffect } from 'react'
import { Check, Zap, AlertTriangle, Star, ChevronDown, ChevronUp, Info } from "lucide-react"
import { haptic, resetFeedback } from '@/lib/feedback'
import { compounds, stackSynergies, hexToRgba } from '@/lib/compounds'

const STORAGE_KEY = 'planx_stack_calculator_state'

export function StackCalculator({ isExpanded, onToggle, beginnerName }: { isExpanded: boolean; onToggle: () => void; beginnerName?: { title: string; subtitle: string } }) {
  const [selectedCompounds, setSelectedCompounds] = useState<string[]>([])
  const [showHelp, setShowHelp] = useState(false)
  
  // Load state from sessionStorage on mount
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed.selectedCompounds)) {
          setSelectedCompounds(parsed.selectedCompounds)
        }
      }
    } catch {}
  }, [])
  
  // Persist state to sessionStorage whenever it changes
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ selectedCompounds }))
    } catch {}
  }, [selectedCompounds])

  const toggleCompound = (name: string) => {
    haptic('light')
    setSelectedCompounds((prev) =>
      prev.includes(name)
        ? prev.filter((n) => n !== name)
        : prev.length < 5
        ? [...prev, name]
        : prev
    )
  }

  const analysis = useMemo(() => {
    if (selectedCompounds.length < 2) {
      return null
    }

    const synergies: { pair: [string, string]; synergy: number; reason: string }[] = []
    const conflicts: string[] = []

    // Maximum possible pairs for the selection
    const maxPairs = (selectedCompounds.length * (selectedCompounds.length - 1)) / 2

    // Check all pairs
    for (let i = 0; i < selectedCompounds.length; i++) {
      for (let j = i + 1; j < selectedCompounds.length; j++) {
        const a = selectedCompounds[i]
        const b = selectedCompounds[j]

        // Check for synergy
        const synergyAB = stackSynergies[a]?.[b]
        const synergyBA = stackSynergies[b]?.[a]
        const synergy = synergyAB || synergyBA

        if (synergy) {
          synergies.push({ pair: [a, b], synergy: synergy.synergy, reason: synergy.reason })
        }

        // Check for conflicts (from compound avoid data)
        const compoundA = compounds.find((c) => c.name === a)
        const compoundB = compounds.find((c) => c.name === b)

        if (compoundA?.avoid?.toLowerCase().includes(b.toLowerCase())) {
          conflicts.push(`${a} warns against ${b}`)
        }
        if (compoundB?.avoid?.toLowerCase().includes(a.toLowerCase())) {
          conflicts.push(`${b} warns against ${a}`)
        }
      }
    }

    // Calculate composite score:
    // - Base: Average of found synergies
    // - Bonus: More synergistic pairs = higher score
    // - Coverage: Higher percentage of pairs with data = better
    const foundPairs = synergies.length
    const coverage = foundPairs / maxPairs
    const avgFoundSynergy = foundPairs > 0 ? synergies.reduce((sum, s) => sum + s.synergy, 0) / foundPairs : 0
    
    // Composite score: weighted combination
    // - If all pairs have synergy data and average is high = can hit 100%
    // - More compounds with known synergies = bonus
    // - Missing pair data = penalty (unknown interactions)
    let compositeScore = 0
    if (foundPairs > 0) {
      // Base score from average synergy
      const baseScore = avgFoundSynergy
      // Coverage multiplier (1.0 if all pairs have data, less otherwise)
      const coverageMultiplier = 0.7 + (coverage * 0.3)
      // Bonus for having more synergistic connections (up to +5 for complex stacks)
      const complexityBonus = Math.min(foundPairs - 1, 5) * 2
      
      compositeScore = Math.min(100, Math.round((baseScore * coverageMultiplier) + complexityBonus))
    }

    // Determine rating based on composite score
    let rating: 'S' | 'A' | 'B' | 'C' | 'D' = 'C'
    let ratingColor = '#A0B0C0'
    let ratingLabel = 'Moderate Stack'

    if (conflicts.length > 0) {
      rating = 'D'
      ratingColor = '#E05252'
      ratingLabel = 'Conflict Detected'
    } else if (compositeScore >= 98) {
      rating = 'S'
      ratingColor = '#C8A84B'
      ratingLabel = 'Elite Protocol'
    } else if (compositeScore >= 88) {
      rating = 'A'
      ratingColor = '#2AB5A3'
      ratingLabel = 'Highly Synergistic'
    } else if (compositeScore >= 75) {
      rating = 'B'
      ratingColor = '#1565A7'
      ratingLabel = 'Good Synergy'
    } else if (compositeScore > 0) {
      rating = 'C'
      ratingColor = '#A0B0C0'
      ratingLabel = 'Moderate Stack'
    } else {
      rating = 'C'
      ratingColor = '#6C3483'
      ratingLabel = 'No Direct Synergy Data'
    }

    // Generate goals
    const goals: string[] = []
    const categories = selectedCompounds.map((name) => compounds.find((c) => c.name === name)?.category || '')

    if (categories.some((c) => c.includes('TISSUE REPAIR') || c.includes('HEALING'))) {
      goals.push('Accelerated Tissue Repair')
    }
    if (categories.some((c) => c.includes('GH') || c.includes('GHRP') || c.includes('GHRH'))) {
      goals.push('Optimized GH Axis')
    }
    if (categories.some((c) => c.includes('FAT') || c.includes('METABOLIC') || c.includes('GLP-1'))) {
      goals.push('Enhanced Fat Loss')
    }
    if (categories.some((c) => c.includes('COGNITIVE') || c.includes('ANXIETY'))) {
      goals.push('Cognitive Enhancement')
    }
    if (categories.some((c) => c.includes('IMMUNE') || c.includes('T-CELL'))) {
      goals.push('Immune Optimization')
    }
    if (categories.some((c) => c.includes('LONGEVITY') || c.includes('ENERGY') || c.includes('MITOCHONDRIA'))) {
      goals.push('Longevity & Cellular Energy')
    }
    if (categories.some((c) => c.includes('ANTI-AGING') || c.includes('COLLAGEN') || c.includes('SKIN'))) {
      goals.push('Anti-Aging & Skin Health')
    }
    if (categories.some((c) => c.includes('SEXUAL') || c.includes('LIBIDO'))) {
      goals.push('Sexual Performance')
    }
    if (categories.some((c) => c.includes('GUT') || c.includes('ANTI-INFLAMMATORY'))) {
      goals.push('Gut Health & Inflammation Control')
    }

    return {
      synergies,
      conflicts,
      compositeScore,
      rating,
      ratingColor,
      ratingLabel,
      goals: goals.slice(0, 4),
    }
  }, [selectedCompounds])

  return (
    <section className="bg-gradient-to-b from-[var(--bg2)] to-[var(--bg)]">
      {/* Header */}
      <div className="w-full px-5 py-5 flex items-center justify-between no-select">
        <button
          onClick={onToggle}
          className="flex items-center gap-4 flex-1 text-left"
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              background: 'rgba(27,158,142,0.2)',
              border: '1.5px solid rgba(27,158,142,0.6)',
              boxShadow: '0 0 12px rgba(27,158,142,0.3)',
            }}
          >
            <Zap className="w-5 h-5 text-[var(--teal)]" />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[15px] text-[var(--white)] tracking-widest uppercase font-bold">{beginnerName ? beginnerName.title : 'COMPOUND STACK CALCULATOR'}</span>
              <button onClick={(e) => { e.stopPropagation(); setShowHelp(h => !h) }} className="no-select shrink-0" style={{ color: showHelp ? '#4ADE80' : 'rgba(74,222,128,0.6)' }}>
                <Info className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-0.5">
              <span className="text-[12px] text-[var(--teal)] font-medium">{beginnerName ? beginnerName.subtitle : 'Select 2–5 compounds to analyze synergy'}</span>
            </div>
          </div>
        </button>
        <button onClick={onToggle} className="shrink-0 pl-3 no-select">
          {isExpanded
            ? <ChevronUp className="w-5 h-5 text-[var(--teal)]" />
            : <ChevronDown className="w-5 h-5 text-[var(--teal)]" />
          }
        </button>
      </div>

      {/* Help Panel */}
      {showHelp && (
        <div className="mx-5 mb-3 p-3.5 rounded-xl animate-fade-up" style={{ background: 'rgba(27,158,142,0.07)', border: '1px solid rgba(27,158,142,0.2)' }}>
          <div className="font-mono text-[9px] text-[var(--teal)] tracking-widest uppercase mb-2 font-bold">HOW TO USE</div>
          <ol className="space-y-1.5 text-[12px] text-[var(--silver)] leading-relaxed list-none">
            <li><span className="text-[var(--teal)] font-bold mr-1.5">1.</span>Tap any compound to select it. Select between 2 and 5 compounds.</li>
            <li><span className="text-[var(--teal)] font-bold mr-1.5">2.</span>The analyser instantly scores synergy between every pair in your selection.</li>
            <li><span className="text-[var(--teal)] font-bold mr-1.5">3.</span>A letter grade (S / A / B / C) rates your overall stack quality.</li>
            <li><span className="text-[var(--teal)] font-bold mr-1.5">4.</span>Any known conflicts between compounds are flagged with a warning.</li>
            <li><span className="text-[var(--teal)] font-bold mr-1.5">5.</span>Tap Clear Selection to start over.</li>
          </ol>
        </div>
      )}

      {/* Expanded content */}
      <div
        className="grid transition-all duration-300"
        style={{ gridTemplateRows: isExpanded ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">
          <div className="px-5 pb-6">
            {/* Compound Selection Grid */}
            <div className="grid grid-cols-2 gap-2 mb-5">
              {compounds.map((c) => {
                const isSelected = selectedCompounds.includes(c.name)
                const isDisabled = !isSelected && selectedCompounds.length >= 5

                return (
                  <button
                    key={c.name}
                    onClick={() => toggleCompound(c.name)}
                    disabled={isDisabled}
                    className={`relative flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-left transition-all no-select ${
                      isSelected
                        ? 'bg-[var(--teal-glow)] border-[var(--teal-dim)]'
                        : isDisabled
                        ? 'bg-[var(--bg3)] border-[var(--border)] opacity-40'
                        : 'bg-[var(--bg3)] border-[var(--border)] active:bg-[var(--surface)]'
                    }`}
                  >
                    <div
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: c.color,
                        boxShadow: isSelected ? `0 0 8px ${c.color}` : 'none',
                      }}
                    />
                    <span className={`text-[13px] font-medium truncate ${
                      isSelected ? 'text-[var(--white)]' : 'text-[var(--white)]'
                    }`}>
                      {c.name}
                    </span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-[var(--teal)] ml-auto shrink-0" />
                    )}
                  </button>
                )
              })}
            </div>

            {/* Analysis Results */}
            {selectedCompounds.length < 2 ? (
              <div className="text-center py-8 text-[var(--muted)] text-[13px]">
                Select at least 2 compounds to see stack analysis
              </div>
            ) : analysis ? (
              <div className="space-y-4">
                {/* Tachometer */}
                <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4">
                  <Tachometer score={analysis.compositeScore} rating={analysis.rating} ratingLabel={analysis.ratingLabel} ratingColor={analysis.ratingColor} />
                </div>

                {/* Goals */}
                {analysis.goals.length > 0 && (
                  <div className="bg-[var(--bg3)] border border-[var(--border)] rounded-xl p-4">
                    <div className="font-mono text-[9px] text-[var(--teal)] tracking-widest uppercase mb-3">
                      POTENTIAL GOALS
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {analysis.goals.map((goal, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--surface)] border border-[var(--border)] rounded-full text-[11px] text-[var(--silver)]"
                        >
                          <Zap className="w-3 h-3 text-[var(--teal)]" />
                          {goal}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Synergies */}
                {analysis.synergies.length > 0 && (
                  <div className="bg-[var(--bg3)] border border-[var(--border)] rounded-xl p-4">
                    <div className="font-mono text-[9px] text-[var(--accent)] tracking-widest uppercase mb-3">
                      SYNERGY BREAKDOWN
                    </div>
                    <div className="space-y-2.5">
                      {analysis.synergies.map((s, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <div
                            className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0"
                            style={{
                              backgroundColor:
                                s.synergy >= 95
                                  ? hexToRgba('#C8A84B', 0.2)
                                  : s.synergy >= 85
                                  ? hexToRgba('#2AB5A3', 0.2)
                                  : hexToRgba('#1565A7', 0.2),
                              color:
                                s.synergy >= 95 ? '#C8A84B' : s.synergy >= 85 ? '#2AB5A3' : '#1565A7',
                            }}
                          >
                            {s.synergy}%
                          </div>
                          <div>
                            <div className="text-[12px] font-medium text-[var(--white)]">
                              {s.pair[0]} + {s.pair[1]}
                            </div>
                            <div className="text-[11px] text-[var(--silver)] mt-0.5">{s.reason}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Conflicts */}
                {analysis.conflicts.length > 0 && (
                  <div className="bg-[rgba(224,82,82,0.08)] border border-[rgba(224,82,82,0.2)] rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-4 h-4 text-[var(--danger)]" />
                      <span className="font-mono text-[9px] text-[var(--danger)] tracking-widest uppercase">
                        CONFLICTS DETECTED
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {analysis.conflicts.map((conflict, i) => (
                        <div key={i} className="text-[12px] text-[#E08888]">
                          {conflict}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Clear Button */}
                <button
                  onClick={() => { setSelectedCompounds([]); resetFeedback() }}
                  className="w-full py-2.5 bg-[var(--surface)] border border-[var(--border)] rounded-lg text-[12px] text-[var(--white)] font-medium active:bg-[var(--bg3)] no-select"
                >
                  Clear Selection
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

function Tachometer({ score, rating, ratingLabel, ratingColor }: {
  score: number
  rating: string
  ratingLabel: string
  ratingColor: string
}) {
  // SVG tachometer — semicircle arc
  const R = 80
  const cx = 100
  const cy = 100
  const startAngle = 210 // degrees
  const endAngle = 330   // total sweep = 240 degrees

  function polarToXY(angle: number, r: number) {
    const rad = (angle * Math.PI) / 180
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    }
  }

  function arcPath(fromDeg: number, toDeg: number, r: number) {
    const start = polarToXY(fromDeg, r)
    const end = polarToXY(toDeg, r)
    const large = toDeg - fromDeg > 180 ? 1 : 0
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${large} 1 ${end.x} ${end.y}`
  }

  // Score maps 0–100 to startAngle–startAngle+240
  const sweep = 240
  const needleAngle = startAngle + (score / 100) * sweep

  // Zone colours
  const zones = [
    { from: 0,  to: 25,  color: '#253040' }, // below threshold
    { from: 25, to: 50,  color: '#1565A7' }, // C — blue
    { from: 50, to: 75,  color: '#1B9E8E' }, // B — teal
    { from: 75, to: 90,  color: '#C8A84B' }, // A — gold
    { from: 90, to: 100, color: '#E05252' }, // S — red/elite
  ]

  const needleEnd = polarToXY(needleAngle, 65)
  const needleBase1 = polarToXY(needleAngle + 90, 8)
  const needleBase2 = polarToXY(needleAngle - 90, 8)

  return (
    <div className="flex flex-col items-center">
      <div className="font-mono text-[9px] text-[var(--silver)] tracking-widest uppercase mb-2 w-full">
        SYNERGY TACHOMETER
      </div>
      <div className="relative" style={{ width: 200, height: 130 }}>
        <svg viewBox="0 0 200 130" width="200" height="130">
          {/* Track background */}
          <path
            d={arcPath(startAngle, startAngle + sweep, R)}
            fill="none"
            stroke="rgba(37,48,64,0.8)"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Zone arcs */}
          {zones.map((z, i) => {
            const fromDeg = startAngle + (z.from / 100) * sweep
            const toDeg = startAngle + (z.to / 100) * sweep
            return (
              <path
                key={i}
                d={arcPath(fromDeg, toDeg, R)}
                fill="none"
                stroke={z.color}
                strokeWidth="12"
                strokeLinecap="butt"
                opacity="0.4"
              />
            )
          })}

          {/* Active fill up to score */}
          {score > 0 && (
            <path
              d={arcPath(startAngle, startAngle + (score / 100) * sweep, R)}
              fill="none"
              stroke={ratingColor}
              strokeWidth="12"
              strokeLinecap="round"
              style={{
                filter: `drop-shadow(0 0 6px ${ratingColor})`,
                transition: 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            />
          )}

          {/* Tick marks */}
          {Array.from({ length: 11 }, (_, i) => {
            const angle = startAngle + (i / 10) * sweep
            const inner = polarToXY(angle, R - 10)
            const outer = polarToXY(angle, R + 4)
            return (
              <line
                key={i}
                x1={inner.x} y1={inner.y}
                x2={outer.x} y2={outer.y}
                stroke="rgba(143,160,176,0.4)"
                strokeWidth="1.5"
              />
            )
          })}

          {/* Needle */}
          {score > 0 && (
            <g style={{ transition: 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
              <polygon
                points={`${needleEnd.x},${needleEnd.y} ${needleBase1.x},${needleBase1.y} ${needleBase2.x},${needleBase2.y}`}
                fill={ratingColor}
                style={{ filter: `drop-shadow(0 0 4px ${ratingColor})` }}
              />
            </g>
          )}

          {/* Centre hub */}
          <circle cx={cx} cy={cy} r="8" fill="var(--surface)" stroke={score > 0 ? ratingColor : 'var(--border)'} strokeWidth="2" />
          {score > 0 && (
            <circle cx={cx} cy={cy} r="5" fill={ratingColor} style={{ filter: `drop-shadow(0 0 4px ${ratingColor})` }} />
          )}

          {/* Zone labels */}
          {[
            { label: 'C', angle: startAngle + 0.3 * sweep, color: '#1565A7' },
            { label: 'B', angle: startAngle + 0.58 * sweep, color: '#1B9E8E' },
            { label: 'A', angle: startAngle + 0.8 * sweep, color: '#C8A84B' },
            { label: 'S', angle: startAngle + 0.95 * sweep, color: '#E05252' },
          ].map(({ label, angle, color }) => {
            const pos = polarToXY(angle, R - 26)
            return (
              <text key={label} x={pos.x} y={pos.y} textAnchor="middle" dominantBaseline="middle"
                fill={color} fontSize="9" fontFamily="monospace" fontWeight="bold" opacity="0.8">
                {label}
              </text>
            )
          })}
        </svg>

        {/* Centre readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
          <div
            className="font-serif text-[32px] font-bold leading-none transition-all duration-500"
            style={{ color: score > 0 ? ratingColor : 'var(--muted)', filter: score > 0 ? `drop-shadow(0 0 8px ${ratingColor})` : 'none' }}
          >
            {score > 0 ? rating : '—'}
          </div>
          <div className="font-mono text-[9px] text-[var(--muted)] tracking-widest uppercase mt-1">
            {score > 0 ? ratingLabel : 'SELECT COMPOUNDS'}
          </div>
          {score > 0 && (
            <div className="font-mono text-[10px] mt-0.5" style={{ color: ratingColor }}>
              {score}%
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
