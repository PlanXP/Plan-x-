'use client'

import { useState, useMemo, useEffect, useRef, useCallback } from "react"
import { ChevronDown, ChevronUp, Activity, Info } from 'lucide-react'

interface CompoundPreset {
  name: string
  halfLifeHours: number
  color: string
  category: string
  defaultDose: number
  unit: string
  frequencies: { label: string; intervalHours: number }[]
  note: string
}

const PRESETS: CompoundPreset[] = [
  {
    name: 'BPC-157',
    halfLifeHours: 0.5,
    color: '#0E9C7A',
    category: 'TISSUE REPAIR',
    defaultDose: 250,
    unit: 'mcg',
    frequencies: [
      { label: '1x Daily', intervalHours: 24 },
      { label: '2x Daily', intervalHours: 12 },
    ],
    note: 'Very short plasma half-life ~30 min. Tissue residence far exceeds plasma levels.',
  },
  {
    name: 'CJC-1295 No DAC',
    halfLifeHours: 0.5,
    color: '#6C35A0',
    category: 'GH PULSE',
    defaultDose: 100,
    unit: 'mcg',
    frequencies: [
      { label: '1x Daily', intervalHours: 24 },
      { label: '3x Daily', intervalHours: 8 },
    ],
    note: 'Pulsatile ~30 min half-life. Mimics endogenous GHRH. No DAC = no receptor bleed.',
  },
  {
    name: 'Ipamorelin',
    halfLifeHours: 2,
    color: '#6C35A0',
    category: 'GHRP',
    defaultDose: 200,
    unit: 'mcg',
    frequencies: [
      { label: '1x Daily', intervalHours: 24 },
      { label: '3x Daily', intervalHours: 8 },
    ],
    note: '~2 hr half-life. Stack with CJC-1295 in same syringe for amplified GH pulse.',
  },
  {
    name: 'TB-500',
    halfLifeHours: 96,
    color: '#0E9C7A',
    category: 'SYSTEMIC HEAL',
    defaultDose: 2500,
    unit: 'mcg',
    frequencies: [
      { label: '2x Weekly', intervalHours: 84 },
      { label: '1x Weekly', intervalHours: 168 },
    ],
    note: '~4 day half-life. Systemic distribution from any injection site. Accumulates well.',
  },
  {
    name: 'Tesamorelin',
    halfLifeHours: 0.6,
    color: '#E07B20',
    category: 'GHRH / VAT',
    defaultDose: 2000,
    unit: 'mcg',
    frequencies: [
      { label: '1x Daily', intervalHours: 24 },
      { label: '5 on / 2 off', intervalHours: 24 },
    ],
    note: '~36 min half-life but VAT reduction effect accumulates over weeks via IGF-1.',
  },
  {
    name: 'Retatrutide',
    halfLifeHours: 158,
    color: '#E07B20',
    category: 'GLP-1/GIP/GCG',
    defaultDose: 4000,
    unit: 'mcg',
    frequencies: [
      { label: '1x Weekly', intervalHours: 168 },
    ],
    note: '~6.6 day half-life. Weekly dosing reaches steady state ~5 weeks. Slow escalation mandatory.',
  },
  {
    name: 'PT-141',
    halfLifeHours: 2,
    color: '#C4283A',
    category: 'SEXUAL FUNCTION',
    defaultDose: 1000,
    unit: 'mcg',
    frequencies: [
      { label: 'As Needed', intervalHours: 72 },
    ],
    note: '~2 hr half-life. On-demand use only. 72 hr minimum between doses to avoid desensitisation.',
  },
  {
    name: 'Melanotan II',
    halfLifeHours: 1.5,
    color: '#C4283A',
    category: 'MELANOGENESIS',
    defaultDose: 500,
    unit: 'mcg',
    frequencies: [
      { label: 'Daily (loading)', intervalHours: 24 },
      { label: 'Every 2–3 Days', intervalHours: 60 },
    ],
    note: '~90 min half-life. Melanin effect persists weeks post-cessation despite short PK.',
  },
  {
    name: 'Selank',
    halfLifeHours: 0.17,
    color: '#7048D8',
    category: 'ANXIOLYTIC',
    defaultDose: 250,
    unit: 'mcg',
    frequencies: [
      { label: '2x Daily', intervalHours: 12 },
      { label: '3x Daily', intervalHours: 8 },
    ],
    note: '~10 min half-life intranasally. CNS effects outlast plasma levels significantly.',
  },
  {
    name: 'GHK-Cu',
    halfLifeHours: 1,
    color: '#0E9C7A',
    category: 'COLLAGEN',
    defaultDose: 1000,
    unit: 'mcg',
    frequencies: [
      { label: '1x Daily', intervalHours: 24 },
      { label: '2x Daily', intervalHours: 12 },
    ],
    note: '~1 hr plasma half-life. Collagen remodelling effects are long-lasting downstream.',
  },
  {
    name: 'NAD+',
    halfLifeHours: 1,
    color: '#1FA84A',
    category: 'LONGEVITY',
    defaultDose: 100,
    unit: 'mg',
    frequencies: [
      { label: 'Daily', intervalHours: 24 },
      { label: 'Every Other Day', intervalHours: 48 },
    ],
    note: '~1 hr half-life subcut. Intracellular NAD+ elevation persists 24–48 hrs post-dose.',
  },
  {
    name: 'MOTS-C',
    halfLifeHours: 3,
    color: '#1A7FCC',
    category: 'AMPK / MITO',
    defaultDose: 5000,
    unit: 'mcg',
    frequencies: [
      { label: 'Daily', intervalHours: 24 },
      { label: '3–5x Weekly', intervalHours: 48 },
    ],
    note: '~3 hr half-life. AMPK activation effects persist well beyond plasma clearance.',
  },
  {
    name: 'Thymosin α-1',
    halfLifeHours: 2,
    color: '#2A94D8',
    category: 'IMMUNE',
    defaultDose: 1600,
    unit: 'mcg',
    frequencies: [
      { label: '2x Weekly', intervalHours: 84 },
      { label: 'Daily (acute)', intervalHours: 24 },
    ],
    note: '~2 hr half-life. T-cell activation cascade outlasts plasma levels substantially.',
  },
  {
    name: 'KPV',
    halfLifeHours: 0.5,
    color: '#0E9C7A',
    category: 'NF-κB / GUT',
    defaultDose: 250,
    unit: 'mcg',
    frequencies: [
      { label: '1x Daily', intervalHours: 24 },
      { label: '2x Daily', intervalHours: 12 },
    ],
    note: '~30 min half-life. Nuclear translocation and NF-κB inhibition is the persistent effect.',
  },
]

function calcCurve(
  dose: number,
  halfLifeHours: number,
  intervalHours: number,
  totalHours: number,
  points: number
): { t: number; level: number }[] {
  const k = Math.LN2 / halfLifeHours
  const result: { t: number; level: number }[] = []
  const step = totalHours / points

  for (let i = 0; i <= points; i++) {
    const t = i * step
    let level = 0
    let doseTime = 0
    while (doseTime <= t) {
      const elapsed = t - doseTime
      level += dose * Math.exp(-k * elapsed)
      doseTime += intervalHours
    }
    result.push({ t, level })
  }
  return result
}

function getSteadyState(dose: number, halfLifeHours: number, intervalHours: number): number {
  const k = Math.LN2 / halfLifeHours
  return dose / (1 - Math.exp(-k * intervalHours))
}

function getClearanceHours(halfLifeHours: number): number {
  return halfLifeHours * 6.64
}

function hexToRgbStr(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `${r},${g},${b}`
}

// ─── Peptide Pulse Monitor ──────────────────────────────────────────────────

interface PulseState {
  // Each pulse: { startTime, amplitude }
  pulses: { startTime: number; amplitude: number }[]
}

function buildPulsePath(
  pulses: { startTime: number; amplitude: number }[],
  now: number,
  W: number,
  H: number,
  windowMs: number
): string {
  // Build a scrolling plasma-concentration curve
  // We render N sample points across the window width
  const N = 200
  const points: { x: number; y: number }[] = []

  for (let i = 0; i <= N; i++) {
    const t = now - windowMs + (i / N) * windowMs // absolute time for this x
    let level = 0

    for (const pulse of pulses) {
      const elapsed = t - pulse.startTime
      if (elapsed < 0) continue
      // Sharp rise: instantaneous at elapsed = 0, then exponential decay
      // We simulate a fast rise (5% of the window) then decay
      const riseMs = windowMs * 0.03
      if (elapsed < riseMs) {
        // rising phase
        level += pulse.amplitude * (elapsed / riseMs)
      } else {
        // decay phase: half-life = 15% of window
        const decayHl = windowMs * 0.18
        const k = Math.LN2 / decayHl
        level += pulse.amplitude * Math.exp(-k * (elapsed - riseMs))
      }
    }

    const x = (i / N) * W
    const y = H - Math.min(level, 1) * H * 0.9 // keep within box
    points.push({ x, y })
  }

  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')
}

interface PeptidePulseProps {
  mode: 'research' | 'beginner'
  triggered: boolean // name was just entered
}

function PeptidePulse({ mode, triggered }: PeptidePulseProps) {
  const isResearch = mode === 'research'
  const colorA = isResearch ? '#1B9E8E' : '#C8A84B' // teal : gold
  const colorB = isResearch ? '#0FF5CE' : '#FFD97D'

  const gradientId = `pulse-grad-${isResearch ? 'r' : 'b'}`
  const filterId = `pulse-glow-${isResearch ? 'r' : 'b'}`

  const W = 300
  const H = 60
  const windowMs = 8000 // 8-second scroll window

  const stateRef = useRef<PulseState>({ pulses: [] })
  const animRef = useRef<number | null>(null)
  const lastIdleRef = useRef<number>(0)
  const [path, setPath] = useState<string>(`M0,${H} L${W},${H}`)
  const [glowOpacity, setGlowOpacity] = useState(0.5)
  const triggeredRef = useRef(false)

  const tick = useCallback(() => {
    const now = Date.now()

    // Fire idle micro-pulse every ~2.2s
    if (now - lastIdleRef.current > 2200) {
      stateRef.current.pulses.push({ startTime: now, amplitude: 0.20 })
      lastIdleRef.current = now
    }

    // Expire old pulses (older than 2 windows)
    stateRef.current.pulses = stateRef.current.pulses.filter(
      p => now - p.startTime < windowMs * 2
    )

    const newPath = buildPulsePath(stateRef.current.pulses, now, W, H, windowMs)
    setPath(newPath)

    animRef.current = requestAnimationFrame(tick)
  }, [])

  // Trigger main pulse when name is entered
  useEffect(() => {
    if (triggered && !triggeredRef.current) {
      triggeredRef.current = true
      stateRef.current.pulses.push({ startTime: Date.now(), amplitude: 1.0 })
      setGlowOpacity(1)
      setTimeout(() => setGlowOpacity(0.5), 1200)
    }
    if (!triggered) {
      triggeredRef.current = false
    }
  }, [triggered])

  useEffect(() => {
    lastIdleRef.current = Date.now() - 1800 // fire first idle pulse quickly
    animRef.current = requestAnimationFrame(tick)
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current)
    }
  }, [tick])

  return (
    <div
      className="relative rounded-xl overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #080C10 0%, #0D1219 100%)',
        border: `1px solid ${isResearch ? 'rgba(27,158,142,0.25)' : 'rgba(200,168,75,0.25)'}`,
        boxShadow: isResearch
          ? `0 0 ${20 + glowOpacity * 20}px rgba(27,158,142,${glowOpacity * 0.3})`
          : `0 0 ${20 + glowOpacity * 20}px rgba(200,168,75,${glowOpacity * 0.3})`,
        transition: 'box-shadow 0.4s ease',
      }}
    >
      {/* Top-right label */}
      <div
        className="absolute top-2 right-3 z-10 font-mono text-[8px] tracking-[0.18em] uppercase"
        style={{ color: isResearch ? 'rgba(27,158,142,0.6)' : 'rgba(200,168,75,0.6)' }}
      >
        SYSTEMIC LOAD: ACTIVE
      </div>

      {/* Scanning line overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.08) 3px, rgba(0,0,0,0.08) 4px)`,
        }}
      />

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        style={{ height: '72px', display: 'block' }}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={colorA} stopOpacity="0.6" />
            <stop offset="50%" stopColor={colorB} stopOpacity="1" />
            <stop offset="100%" stopColor={colorA} stopOpacity="0.6" />
          </linearGradient>
          <filter id={filterId} x="-20%" y="-60%" width="140%" height="220%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Baseline */}
        <line
          x1="0" y1={H - 1} x2={W} y2={H - 1}
          stroke={isResearch ? 'rgba(27,158,142,0.15)' : 'rgba(200,168,75,0.15)'}
          strokeWidth="0.5"
        />

        {/* Glow layer */}
        <path
          d={path}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${filterId})`}
          opacity={glowOpacity * 0.5}
        />

        {/* Main filament */}
        <path
          d={path}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Fill under curve */}
        <path
          d={`${path} L${W},${H} L0,${H} Z`}
          fill={isResearch ? 'rgba(27,158,142,0.06)' : 'rgba(200,168,75,0.06)'}
        />
      </svg>
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function PKDashboard({ isExpanded, onToggle, beginnerName }: {
  isExpanded: boolean
  onToggle: () => void
  beginnerName?: { title: string; subtitle: string }
}) {
  const [showHelp, setShowHelp] = useState(false)
  const [selectedPreset, setSelectedPreset] = useState<CompoundPreset>(PRESETS[0])
  const [freqIndex, setFreqIndex] = useState(0)
  const [compareMode, setCompareMode] = useState(false)

  // Section 2: user name
  const [userName, setUserName] = useState('')
  const [pulseFired, setPulseFired] = useState(false)
  const prevNameRef = useRef('')

  const mode = beginnerName ? 'beginner' : 'research'

  // Detect name entry → trigger pulse
  useEffect(() => {
    const wasEmpty = prevNameRef.current.trim() === ''
    const hasName = userName.trim().length > 0
    if (wasEmpty && hasName) {
      setPulseFired(true)
      setTimeout(() => setPulseFired(false), 100) // brief flag, pulse remembers
    }
    prevNameRef.current = userName
  }, [userName])

  const freq = selectedPreset.frequencies[Math.min(freqIndex, selectedPreset.frequencies.length - 1)]
  const altFreq = selectedPreset.frequencies[selectedPreset.frequencies.length > 1 ? (freqIndex === 0 ? 1 : 0) : 0]

  const totalHours = useMemo(() => {
    const cycleHours = freq.intervalHours * 10
    return Math.max(cycleHours, selectedPreset.halfLifeHours * 30, 48)
  }, [selectedPreset, freq])

  const POINTS = 300

  const curve1 = useMemo(() =>
    calcCurve(selectedPreset.defaultDose, selectedPreset.halfLifeHours, freq.intervalHours, totalHours, POINTS),
    [selectedPreset, freq, totalHours]
  )

  const curve2 = useMemo(() =>
    compareMode
      ? calcCurve(selectedPreset.defaultDose, selectedPreset.halfLifeHours, altFreq.intervalHours, totalHours, POINTS)
      : [],
    [selectedPreset, altFreq, totalHours, compareMode]
  )

  const steadyState1 = getSteadyState(selectedPreset.defaultDose, selectedPreset.halfLifeHours, freq.intervalHours)
  const steadyState2 = compareMode
    ? getSteadyState(selectedPreset.defaultDose, selectedPreset.halfLifeHours, altFreq.intervalHours)
    : 0
  const clearanceHours = getClearanceHours(selectedPreset.halfLifeHours)

  const allLevels = [...curve1.map(p => p.level), ...(compareMode ? curve2.map(p => p.level) : [])]
  const maxLevel = Math.max(...allLevels) * 1.15
  const W = 100
  const H = 100

  function toSVG(t: number, level: number) {
    const x = (t / totalHours) * W
    const y = H - (level / maxLevel) * H
    return { x, y }
  }

  const path1 = curve1.map((p, i) => {
    const { x, y } = toSVG(p.t, p.level)
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`
  }).join(' ')

  const path2 = curve2.map((p, i) => {
    const { x, y } = toSVG(p.t, p.level)
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`
  }).join(' ')

  const steadyY1 = H - (steadyState1 / maxLevel) * H
  const steadyY2 = compareMode ? H - (steadyState2 / maxLevel) * H : 0
  const steadyStateReachedHours = selectedPreset.halfLifeHours * 5

  const xTicks = 5
  const formatHours = (h: number) => {
    if (h < 24) return `${Math.round(h)}h`
    if (h < 168) return `${(h / 24).toFixed(1)}d`
    return `${(h / 168).toFixed(1)}w`
  }

  const clearanceDays = clearanceHours < 24
    ? `${clearanceHours.toFixed(1)} hours`
    : clearanceHours < 168
    ? `${(clearanceHours / 24).toFixed(1)} days`
    : `${(clearanceHours / 168).toFixed(1)} weeks`

  const isResearch = mode === 'research'

  return (
    <section className="bg-gradient-to-b from-[var(--bg2)] to-[var(--bg)]">
      <div className="w-full px-5 py-5 flex items-center justify-between no-select">
        <button
          onClick={onToggle}
          className="flex items-center gap-4 flex-1 text-left"
          style={{ WebkitTapHighlightColor: 'transparent' }}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              background: 'rgba(200,168,75,0.15)',
              border: '1.5px solid rgba(200,168,75,0.5)',
              boxShadow: '0 0 12px rgba(200,168,75,0.2)',
            }}
          >
            <Activity className="w-5 h-5 text-[var(--gold)]" />
          </div>
          <div className="text-left flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[15px] text-[var(--white)] tracking-widest uppercase font-bold">
                {beginnerName ? beginnerName.title : 'THE KINETIC-CORE'}
              </span>
              <button
                onClick={(e) => { e.stopPropagation(); setShowHelp(h => !h) }}
                className="no-select shrink-0"
                style={{ color: showHelp ? '#4ADE80' : 'rgba(74,222,128,0.6)' }}
              >
                <Info className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-0.5">
              <span className="text-[12px] font-medium text-[var(--gold)]">
                {beginnerName ? beginnerName.subtitle : 'Steady-state · Peak & Trough · Clearance Timer'}
              </span>
            </div>
          </div>
        </button>
        <button onClick={onToggle} className="shrink-0 pl-3 no-select">
          {isExpanded
            ? <ChevronUp className="w-5 h-5 text-[var(--gold)]" />
            : <ChevronDown className="w-5 h-5 text-[var(--gold)]" />
          }
        </button>
      </div>

      {/* Help Panel */}
      {showHelp && (
        <div className="mx-5 mb-3 p-3.5 rounded-xl animate-fade-up" style={{ background: 'rgba(200,168,75,0.07)', border: '1px solid rgba(200,168,75,0.2)' }}>
          <div className="font-mono text-[9px] text-[var(--gold)] tracking-widest uppercase mb-2 font-bold">HOW TO USE</div>
          <ol className="space-y-1.5 text-[12px] text-[var(--silver)] leading-relaxed list-none">
            <li><span className="text-[var(--gold)] font-bold mr-1.5">1.</span>Enter your name to initialise your protocol session and trigger the Peptide Pulse.</li>
            <li><span className="text-[var(--gold)] font-bold mr-1.5">2.</span>Select a compound from the pill buttons to load its half-life data.</li>
            <li><span className="text-[var(--gold)] font-bold mr-1.5">3.</span>Choose your injection frequency (e.g. Daily, 2x Weekly).</li>
            <li><span className="text-[var(--gold)] font-bold mr-1.5">4.</span>The sawtooth graph shows how plasma levels build up over time — peaks after each dose, troughs before the next.</li>
            <li><span className="text-[var(--gold)] font-bold mr-1.5">5.</span>The gold vertical line marks when you reach full Steady State (5 half-lives).</li>
            <li><span className="text-[var(--gold)] font-bold mr-1.5">6.</span>The Clearance Timer shows exactly when 99% of the compound is washed out.</li>
            <li><span className="text-[var(--gold)] font-bold mr-1.5">7.</span>Toggle Compare to overlay two frequencies and see which produces more stable levels.</li>
          </ol>
        </div>
      )}

      {isExpanded && (
        <div className="px-4 pb-6 space-y-4">

          {/* ── SECTION 2: Identity Input ── */}
          <div
            className="rounded-xl p-4"
            style={{
              background: 'var(--surface)',
              border: `1px solid ${isResearch ? 'rgba(27,158,142,0.2)' : 'rgba(200,168,75,0.2)'}`,
            }}
          >
            <div className="font-mono text-[9px] tracking-widest uppercase mb-2" style={{ color: isResearch ? 'var(--teal)' : 'var(--gold)' }}>
              PROTOCOL IDENTITY — SECTION 2
            </div>
            <div className="relative">
              <input
                type="text"
                value={userName}
                onChange={e => setUserName(e.target.value)}
                placeholder="Enter your name to initialise…"
                className="w-full bg-transparent font-mono text-[13px] text-[var(--white)] placeholder:text-[var(--muted)] outline-none border-b pb-1.5"
                style={{
                  borderColor: userName.trim()
                    ? (isResearch ? 'rgba(27,158,142,0.7)' : 'rgba(200,168,75,0.7)')
                    : 'var(--border)',
                  transition: 'border-color 0.3s ease',
                }}
              />
              {userName.trim() && (
                <div
                  className="mt-1.5 font-mono text-[9px] tracking-widest uppercase"
                  style={{ color: isResearch ? 'var(--teal)' : 'var(--gold)', opacity: 0.8 }}
                >
                  ↑ OPERATOR: {userName.trim().toUpperCase()} — SESSION ACTIVE
                </div>
              )}
            </div>
          </div>

          {/* ── SECTION 3: Peptide Pulse Monitor ── */}
          <div>
            <div className="font-mono text-[9px] tracking-widest uppercase mb-2" style={{ color: isResearch ? 'rgba(27,158,142,0.7)' : 'rgba(200,168,75,0.7)' }}>
              PHARMACOKINETIC PULSE — SECTION 3
            </div>
            <PeptidePulse
              mode={isResearch ? 'research' : 'beginner'}
              triggered={pulseFired}
            />
          </div>

          {/* Compound selector */}
          <div>
            <div className="font-mono text-[9px] text-[var(--silver)] tracking-widest uppercase mb-2">
              SELECT COMPOUND
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.name}
                  onClick={() => { setSelectedPreset(p); setFreqIndex(0) }}
                  className="px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-all no-select"
                  style={
                    selectedPreset.name === p.name
                      ? { background: `rgba(${hexToRgbStr(p.color)},0.2)`, borderColor: p.color, color: p.color }
                      : { background: 'var(--bg3)', borderColor: 'var(--border)', color: 'var(--muted)' }
                  }
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* Frequency selector */}
          {selectedPreset.frequencies.length > 1 && (
            <div>
              <div className="font-mono text-[9px] text-[var(--silver)] tracking-widest uppercase mb-2">
                PRIMARY FREQUENCY
              </div>
              <div className="flex gap-2">
                {selectedPreset.frequencies.map((f, i) => (
                  <button
                    key={f.label}
                    onClick={() => setFreqIndex(i)}
                    className="flex-1 py-2 rounded-lg border text-[12px] font-medium transition-all no-select"
                    style={
                      freqIndex === i
                        ? { background: `rgba(${hexToRgbStr(selectedPreset.color)},0.15)`, borderColor: selectedPreset.color, color: selectedPreset.color }
                        : { background: 'var(--bg3)', borderColor: 'var(--border)', color: 'var(--muted)' }
                    }
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Compare toggle */}
          {selectedPreset.frequencies.length > 1 && (
            <button
              onClick={() => setCompareMode(c => !c)}
              className="w-full py-2 rounded-lg border text-[12px] font-medium transition-all no-select"
              style={
                compareMode
                  ? { background: 'rgba(27,158,142,0.1)', borderColor: 'var(--teal-dim)', color: 'var(--teal)' }
                  : { background: 'var(--bg3)', borderColor: 'var(--border)', color: 'var(--muted)' }
              }
            >
              {compareMode ? '✓ Comparing frequencies' : 'Compare vs. alternate frequency'}
            </button>
          )}

          {/* SVG Chart */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[9px] text-[var(--silver)] tracking-widest uppercase">
                PLASMA LEVEL SIMULATION — SAWTOOTH CURVE
              </span>
            </div>

            <div className="relative">
              <svg
                viewBox={`-2 -4 ${W + 10} ${H + 14}`}
                className="w-full"
                style={{ height: '180px' }}
                preserveAspectRatio="none"
              >
                {[0.25, 0.5, 0.75, 1].map(frac => (
                  <line
                    key={frac}
                    x1="0" y1={H - frac * H}
                    x2={W} y2={H - frac * H}
                    stroke="rgba(37,48,64,0.8)" strokeWidth="0.5"
                  />
                ))}

                {steadyY1 > 0 && steadyY1 < H && (
                  <line
                    x1="0" y1={steadyY1}
                    x2={W} y2={steadyY1}
                    stroke={selectedPreset.color}
                    strokeWidth="0.4"
                    strokeDasharray="1.5,1"
                    opacity="0.6"
                  />
                )}

                {compareMode && steadyY2 > 0 && steadyY2 < H && (
                  <line
                    x1="0" y1={steadyY2}
                    x2={W} y2={steadyY2}
                    stroke="rgba(42,181,163,0.5)"
                    strokeWidth="0.4"
                    strokeDasharray="1.5,1"
                  />
                )}

                {(() => {
                  const ssx = (steadyStateReachedHours / totalHours) * W
                  return ssx < W ? (
                    <line
                      x1={ssx} y1="0"
                      x2={ssx} y2={H}
                      stroke="rgba(200,168,75,0.4)"
                      strokeWidth="0.5"
                      strokeDasharray="2,1"
                    />
                  ) : null
                })()}

                <path
                  d={`${path1} L${W},${H} L0,${H} Z`}
                  fill={`rgba(${hexToRgbStr(selectedPreset.color)},0.08)`}
                />
                <path
                  d={path1}
                  fill="none"
                  stroke={selectedPreset.color}
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {compareMode && path2 && (
                  <>
                    <path d={`${path2} L${W},${H} L0,${H} Z`} fill="rgba(42,181,163,0.05)" />
                    <path
                      d={path2}
                      fill="none"
                      stroke="#2AB5A3"
                      strokeWidth="1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="2,1"
                    />
                  </>
                )}

                <line x1="0" y1={H} x2={W} y2={H} stroke="rgba(37,48,64,0.8)" strokeWidth="0.5" />

                {Array.from({ length: xTicks + 1 }, (_, i) => {
                  const t = (i / xTicks) * totalHours
                  const x = (i / xTicks) * W
                  return (
                    <text key={i} x={x} y={H + 5} textAnchor="middle" fill="rgba(143,160,176,0.7)" fontSize="2.8">
                      {formatHours(t)}
                    </text>
                  )
                })}
              </svg>

              <div className="flex items-center gap-4 mt-1 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-0.5 rounded" style={{ background: selectedPreset.color }} />
                  <span className="text-[10px] text-[var(--silver)]">{freq.label}</span>
                </div>
                {compareMode && (
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-0.5 rounded border-t border-dashed border-[var(--teal)]" />
                    <span className="text-[10px] text-[var(--teal)]">{altFreq.label}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-px" style={{ borderTop: `1px dashed ${selectedPreset.color}` }} />
                  <span className="text-[10px] text-[var(--muted)]">Steady state</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-px h-3 bg-[var(--gold)] opacity-50" />
                  <span className="text-[10px] text-[var(--gold)]">Full saturation</span>
                </div>
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-[var(--bg3)] border border-[var(--border)] rounded-xl p-3 text-center">
              <div className="font-mono text-[9px] text-[var(--muted)] tracking-widest uppercase mb-1">HALF-LIFE</div>
              <div className="font-mono text-[15px] font-bold" style={{ color: selectedPreset.color }}>
                {selectedPreset.halfLifeHours < 1
                  ? `${Math.round(selectedPreset.halfLifeHours * 60)}m`
                  : selectedPreset.halfLifeHours < 24
                  ? `${selectedPreset.halfLifeHours}h`
                  : `${(selectedPreset.halfLifeHours / 24).toFixed(1)}d`}
              </div>
            </div>
            <div className="bg-[var(--bg3)] border border-[var(--border)] rounded-xl p-3 text-center">
              <div className="font-mono text-[9px] text-[var(--muted)] tracking-widest uppercase mb-1">STEADY STATE</div>
              <div className="font-mono text-[15px] font-bold text-[var(--gold)]">
                {steadyStateReachedHours < 1
                  ? `${Math.round(steadyStateReachedHours * 60)}m`
                  : steadyStateReachedHours < 24
                  ? `${steadyStateReachedHours.toFixed(1)}h`
                  : steadyStateReachedHours < 168
                  ? `${(steadyStateReachedHours / 24).toFixed(1)}d`
                  : `${(steadyStateReachedHours / 168).toFixed(1)}w`}
              </div>
            </div>
            <div className="bg-[rgba(224,82,82,0.06)] border border-[rgba(224,82,82,0.2)] rounded-xl p-3 text-center">
              <div className="font-mono text-[9px] text-[var(--muted)] tracking-widest uppercase mb-1">99% WASHOUT</div>
              <div className="font-mono text-[13px] font-bold text-[#E08888] leading-tight">
                {clearanceDays}
              </div>
            </div>
          </div>

          {/* Clearance timer bar */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3">
            <div className="font-mono text-[9px] text-[var(--muted)] tracking-widest uppercase mb-2">
              CLEARANCE TIMER — HALF-LIFE PROGRESSION
            </div>
            <div className="space-y-1.5">
              {[
                { hl: 1, pct: 50, label: '50% remaining' },
                { hl: 2, pct: 25, label: '25% remaining' },
                { hl: 3, pct: 12.5, label: '12.5% remaining' },
                { hl: 4, pct: 6.25, label: '6.25% remaining' },
                { hl: 5, pct: 3.125, label: '~3% — physiological clearance' },
                { hl: 6.64, pct: 1, label: '99% cleared — clean slate ✓' },
              ].map(({ hl, pct, label }) => {
                const t = selectedPreset.halfLifeHours * hl
                const isClean = hl >= 6
                return (
                  <div key={hl} className="flex items-center gap-2">
                    <div className="w-16 shrink-0">
                      <span className="font-mono text-[10px]" style={{ color: isClean ? '#4CAF50' : 'var(--muted)' }}>
                        {t < 1 ? `${Math.round(t * 60)}m` : t < 24 ? `${t.toFixed(1)}h` : t < 168 ? `${(t / 24).toFixed(1)}d` : `${(t / 168).toFixed(1)}w`}
                      </span>
                    </div>
                    <div className="flex-1 h-1.5 bg-[var(--bg3)] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          background: isClean
                            ? 'rgba(76,175,80,0.6)'
                            : `rgba(${hexToRgbStr(selectedPreset.color)},${0.3 + (pct / 100) * 0.5})`,
                        }}
                      />
                    </div>
                    <span className="text-[9px] text-[var(--muted)] shrink-0 w-36 text-right">{label}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* PlanX Research Note */}
          <div className="bg-[var(--bg3)] border border-[var(--border)] rounded-xl p-3">
            <div className="font-mono text-[9px] text-[var(--teal)] tracking-widest uppercase mb-1.5">
              PLANX RESEARCH NOTE — {selectedPreset.name.toUpperCase()}
            </div>
            <p className="text-[12px] text-[var(--silver)] leading-relaxed">
              {selectedPreset.note}
            </p>
            <div className="mt-2 pt-2 border-t border-[var(--border)] flex gap-3 flex-wrap">
              <span className="font-mono text-[10px] text-[var(--muted)]">
                t½ <span className="text-[var(--silver)]">
                  {selectedPreset.halfLifeHours < 1
                    ? `${Math.round(selectedPreset.halfLifeHours * 60)} min`
                    : `${selectedPreset.halfLifeHours}h`}
                </span>
              </span>
              <span className="font-mono text-[10px] text-[var(--muted)]">
                Category <span className="text-[var(--silver)]">{selectedPreset.category}</span>
              </span>
              <span className="font-mono text-[10px] text-[var(--muted)]">
                Default dose <span className="text-[var(--silver)]">{selectedPreset.defaultDose} {selectedPreset.unit}</span>
              </span>
            </div>
          </div>

        </div>
      )}
    </section>
  )
}
