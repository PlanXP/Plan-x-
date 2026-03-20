'use client'

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Compound } from '@/lib/compounds'
import { THEMES, applyTheme, THEME_STORAGE_KEY } from '@/lib/themes'

interface StatsBarProps {
  viewedCount: number
  totalCount: number
  compounds: Compound[]
  mode: 'advanced' | 'beginner'
  onNameChange?: (name: string) => void
  onCompoundSelect?: (name: string) => void
}

// ─────────────────────────────────────────────────────────────────────────────
// SHARED PK CLOCK — single rAF loop, all 3 sections read the same value
// Shape: 0.2s sharp spike → 2.8s exponential decay → repeat
// ─────────────────────────────────────────────────────────────────────────────
const PERIOD = 3.0   // total seconds per cycle
const RISE   = 0.2   // spike rise seconds
const DECAY  = 2.8   // decay tail seconds

function usePKClock(): number {
  const [val, setVal] = useState(0)
  const t0 = useRef(performance.now())

  useEffect(() => {
    let raf: number
    const tick = () => {
      const elapsed = (performance.now() - t0.current) / 1000
      const phase   = elapsed % PERIOD          // 0 → PERIOD
      let v: number
      if (phase < RISE) {
        v = phase / RISE                        // linear 0→1
      } else {
        const t = (phase - RISE) / DECAY        // 0→1 across decay window
        v = Math.exp(-t * 4)                    // exponential decay
      }
      setVal(v)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return val
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPOSITE SINE WAVEFORM — unique per name, exact spec algorithm
// For each char: freq = charCode * 0.1, amp = (charCode % 20) + 10, phase = i * PI/4
// ─────────────────────────────────────────────────────────────────────────────
function buildCompositePath(name: string, W: number, H: number, pkScale: number): string {
  if (!name) return `M0,${H / 2} L${W},${H / 2}`
  const chars = name.toUpperCase().split('')
  const cx    = H / 2   // baseline y
  const N     = 160     // sample points

  const points = Array.from({ length: N + 1 }, (_, i) => {
    const x = (i / N) * W
    const t = (i / N) * Math.PI * 2   // one cycle across the width

    // Sum contributions from every character
    let y = cx
    chars.forEach((ch, idx) => {
      const code = ch.charCodeAt(0)
      const freq = code * 0.1
      const amp  = ((code % 20) + 10) * pkScale   // pk modulates amplitude
      const phi  = idx * (Math.PI / 4)
      y -= Math.sin(freq * t + phi) * (amp / chars.length)
    })

    // Clamp to visible area with 10% padding
    const pad = H * 0.1
    return { x, y: Math.max(pad, Math.min(H - pad, y)) }
  })

  return points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(' ')
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 1: VISCOUS RADAR (LEFT)
// 4s shockwave cycle, blur(10px), easeOutSine organic motion
// ─────────────────────────────────────────────────────────────────────────────
function ViscousRadar({ color, pk }: { color: string; pk: number }) {
  const blurPx = 6 + pk * 4   // blur(6-10px) peaks on PK spike
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {[0, 1.33, 2.67].map((delay) => (
        <motion.div
          key={delay}
          className="absolute rounded-full border"
          style={{ borderColor: color, filter: `blur(${blurPx}px)` }}
          initial={{ width: 8, height: 8, opacity: 0 }}
          animate={{
            width:   [8, 80, 80],
            height:  [8, 80, 80],
            opacity: [0, 0.6, 0],
          }}
          transition={{
            duration: 4,
            delay,
            repeat: Infinity,
            ease: [0.39, 0.575, 0.565, 1],   // easeOutSine
            times: [0, 0.65, 1],
          }}
        />
      ))}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 2: HEX REACTOR BACKGROUND
// ─────────────────────────────────────────────────────────────────────────────
function hexPoints(cx: number, cy: number, r: number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 30)
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`
  }).join(' ')
}

function HexReactor({ color, pk }: { color: string; pk: number }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
      {/* Outer rotating rings */}
      <motion.svg
        width="80" height="80" viewBox="0 0 80 80"
        style={{ position: 'absolute' }}
        animate={{ rotate: 360 }}
        transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
      >
        {[32, 23, 15].map((r, i) => (
          <polygon
            key={r}
            points={hexPoints(40, 40, r)}
            fill="none"
            stroke={color}
            strokeWidth={i === 0 ? 0.8 : 0.5}
            opacity={0.1 + pk * 0.3 + i * 0.05}
          />
        ))}
      </motion.svg>
      {/* Counter-rotating inner */}
      <motion.svg
        width="40" height="40" viewBox="0 0 40 40"
        style={{ position: 'absolute' }}
        animate={{ rotate: -360 }}
        transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
      >
        <polygon points={hexPoints(20, 20, 16)} fill={color} opacity={0.05 + pk * 0.1} />
        <polygon points={hexPoints(20, 20, 9)}  fill={color} opacity={0.1  + pk * 0.18} />
      </motion.svg>
      {/* Core glow dot */}
      <div style={{
        position: 'absolute',
        width:  `${8 + pk * 20}px`,
        height: `${8 + pk * 20}px`,
        borderRadius: '50%',
        background: color,
        opacity: 0.2 + pk * 0.5,
        filter: `blur(${3 + pk * 9}px)`,
        transition: 'all 0.04s linear',
      }} />
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// PARTICLE DISSOLVE — chars fly to the right over 2 seconds
// ─────────────────────────────────────────────────────────────────────────────
interface Particle { id: number; char: string; x: number; y: number; dx: number; dy: number }

function ParticleLayer({ particles, color }: { particles: Particle[]; color: string }) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-visible" style={{ zIndex: 20 }}>
      <AnimatePresence>
        {particles.map(p => (
          <motion.span
            key={p.id}
            className="absolute font-mono font-bold text-[10px]"
            style={{ left: p.x, top: p.y, color, originX: 0.5, originY: 0.5 }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: p.dx, y: p.dy, opacity: 0, scale: 0.3 }}
            exit={{}}
            transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
          >
            {p.char}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// DATA STREAM — vertical falling binary bits, shown during de-materialisation
// ─────────────────────────────────────────────────────────────────────────────
const DATA_CHARS = ['0','1','0','1','A','F','3','E','B','C','7','D','0','1']

function DataStream({ accentColor }: { accentColor: string }) {
  const cols = 5
  return (
    <div className="flex gap-[6px] items-start justify-center w-full overflow-hidden" style={{ height: '52px' }}>
      {Array.from({ length: cols }, (_, col) => (
        <motion.div
          key={col}
          className="flex flex-col gap-[1px]"
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: [-36, 0, 36], opacity: [0, 0.9, 0] }}
          transition={{
            duration: 2,
            delay: col * 0.08,
            ease: 'linear',
          }}
        >
          {Array.from({ length: 7 }, (_, row) => (
            <div
              key={row}
              style={{
                fontFamily: "'SFMono-Regular', 'SF Mono', 'Roboto Mono', monospace",
                fontSize: '7px',
                fontWeight: 700,
                color: accentColor,
                opacity: 0.4 + (row / 7) * 0.6,
                lineHeight: 1,
                letterSpacing: '0.02em',
              }}
            >
              {DATA_CHARS[(col * 3 + row) % DATA_CHARS.length]}
            </div>
          ))}
        </motion.div>
      ))}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export function StatsBar({ viewedCount, totalCount, compounds, mode, onNameChange, onCompoundSelect }: StatsBarProps) {
  const isResearch   = mode === 'advanced'
  const primaryColor = isResearch ? '#1B9E8E' : '#C8A84B'
  const accentColor  = isResearch ? '#0FF5CE' : '#FFD97D'

  // Single shared PK clock — all sections read this
  const pk = usePKClock()

  // ── Theme selector state ────────────────────────────────────────────────────
  const [themeIdx, setThemeIdx] = useState<number>(() => {
    if (typeof window === 'undefined') return 0
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY)
      if (saved) {
        const idx = THEMES.findIndex(t => t.name === saved)
        return idx >= 0 ? idx : 0
      }
    } catch { /**/ }
    return 0
  })
  const [themeFlash, setThemeFlash] = useState(false)

  const cycleTheme = useCallback((dir: 1 | -1) => {
    setThemeIdx(prev => {
      const next = (prev + dir + THEMES.length) % THEMES.length
      applyTheme(THEMES[next])
      try { localStorage.setItem(THEME_STORAGE_KEY, THEMES[next].name) } catch { /**/ }
      return next
    })
    setThemeFlash(true)
    setTimeout(() => setThemeFlash(false), 350)
  }, [])

  // Apply saved theme on mount
  useEffect(() => {
    applyTheme(THEMES[themeIdx])
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Compound search state ───────────────────────────────────────────────────
  const [searchVal,  setSearchVal]  = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)

  // ── Identity state machine ────────────────────────────────────────────────
  const [inputName,     setInputName]     = useState('')
  const [committedName, setCommittedName] = useState('')
  const [midPhase, setMidPhase] = useState<'idle' | 'typing' | 'dissolving' | 'verified' | 'active'>('idle')
  const [accessBlink,  setAccessBlink]   = useState(true)
  const [beaconPulse,  setBeaconPulse]   = useState(0)   // 0-1, for box-shadow
  const [particles,    setParticles]     = useState<Particle[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const particleIdRef = useRef(0)

  // ACCESS IDENTITY blink (idle only)
  useEffect(() => {
    if (midPhase !== 'idle') return
    const iv = setInterval(() => setAccessBlink(b => !b), 900)
    return () => clearInterval(iv)
  }, [midPhase])

  // Beacon beacon pulse on middle box (idle only)
  useEffect(() => {
    if (midPhase !== 'idle') return
    let raf: number
    const t0 = performance.now()
    const tick = () => {
      const t = (performance.now() - t0) / 1000
      setBeaconPulse((Math.sin(t * 2.2) + 1) / 2)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [midPhase])

  // Waveform SVG dims
  const waveW = 100
  const waveH = 38

  // Composite path — recomputed when name or pk changes
  // pk modulates amplitude so waveform "breathes" in sync
  const wavePath = useMemo(
    () => buildCompositePath(committedName, waveW, waveH, 0.7 + pk * 0.6),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [committedName, pk]
  )

  // ── Interaction handlers ──────────────────────────────────────────────────
  const handleMiddleClick = useCallback(() => {
    if (midPhase === 'idle' || midPhase === 'active') {
      setMidPhase('typing')
      setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [midPhase])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputName.trim()) {
      const name = inputName.trim()
      setInputName('')
      setMidPhase('dissolving')

      // Build particles from name chars
      const newParticles: Particle[] = name.toUpperCase().split('').map((ch, i) => ({
        id: ++particleIdRef.current,
        char: ch,
        x: 10 + i * 9,
        y: 16,
        dx: 100 + Math.random() * 60,   // fly toward section 3 (right)
        dy: (Math.random() - 0.5) * 30,
      }))
      setParticles(newParticles)

      // After 2s dissolve → VERIFIED for 2s → ACTIVE
      setTimeout(() => {
        setParticles([])
        setCommittedName(name)
        setMidPhase('verified')
        onNameChange?.(name)
      }, 2000)

      setTimeout(() => {
        setMidPhase('active')
      }, 4000)   // 2s dissolve + 2s verified
    }
    if (e.key === 'Escape') {
      setInputName('')
      setMidPhase(committedName ? 'active' : 'idle')
    }
  }, [inputName, committedName, onNameChange])

  // ── Derived values ────────────────────────────────────────────────────────
  const progressPct = totalCount > 0 ? (viewedCount / totalCount) * 100 : 0

  // PK modulated name text scale + glow — brightest element
  const nameGlowPx = 8 + pk * 28
  const nameScale  = 1 + pk * 0.14

  return (
    <div
      className="grid grid-cols-3"
      style={{
        background:            'var(--bg)',
        backdropFilter:        'blur(30px)',
        WebkitBackdropFilter:  'blur(30px)',
        borderTop:    '1px solid var(--text-40)',
        borderBottom: '1px solid var(--text-40)',
      }}
    >

      {/* ══════════════════════════════════════════════════════════════
          LEFT — VISCOUS RADAR
          ══════════════════════════════════════════════════════════════ */}
      <div
        className="relative py-3 px-2 text-center overflow-hidden"
        style={{ borderRight: '1px solid var(--text-15)' }}
      >
        <ViscousRadar color={primaryColor} pk={pk} />

        <div className="relative z-10">
          {/* Spec: text-white font-bold */}
          <span
            className="font-mono font-bold block leading-none mb-0.5 text-[var(--white)]"
            style={{
              fontSize: 'clamp(18px, 5.5vw, 26px)',
              textShadow: `0 0 ${10 + pk * 18}px ${primaryColor}`,
              transition: 'text-shadow 0.04s linear',
            }}
          >
            {viewedCount}/{totalCount}
          </span>
          <span
            className="text-[9px] font-bold tracking-[0.22em] uppercase"
            style={{ fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, monospace', color: 'var(--text-90)' }}
          >
            VIEWED
          </span>

          {/* Progress bar */}
          <div
            className="mt-2 rounded-full overflow-hidden mx-auto"
            style={{ height: '3px', maxWidth: '58px', background: 'var(--text-10)' }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${primaryColor}, ${accentColor})` }}
              initial={{ width: '0%' }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          MIDDLE — THEME SELECTOR
          ══════════════════════════════════════════════════════════════ */}
      <div
        className="relative flex flex-col items-center justify-center overflow-hidden"
        style={{
          borderRight: '1px solid var(--text-20)',
          borderLeft:  '1px solid var(--text-06)',
          minHeight:   'clamp(72px, 20vw, 92px)',
          background:  themeFlash ? `${THEMES[themeIdx].teal}18` : 'transparent',
          transition:  'background 0.35s ease',
        }}
      >
        {/* Theme name label */}
        <div
          className="text-[7px] font-bold tracking-[0.22em] uppercase mb-1"
          style={{ fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, monospace', color: 'var(--text-45)' }}
        >
          THEME
        </div>

        {/* Colour swatch dots — show current theme colour */}
        <div className="flex items-center gap-[3px] mb-1.5">
          {[THEMES[themeIdx].teal, THEMES[themeIdx].accent, THEMES[themeIdx].gold].map((c, i) => (
            <div
              key={i}
              style={{
                width: 5, height: 5, borderRadius: '50%',
                background: c,
                boxShadow: `0 0 4px ${c}`,
              }}
            />
          ))}
        </div>

        {/* Theme name + arrows row */}
        <div className="flex items-center gap-1">
          {/* Prev arrow */}
          <button
            onClick={() => cycleTheme(-1)}
            className="flex items-center justify-center no-select"
            style={{
              width: 18, height: 18,
              color: 'var(--text-50)',
              background: 'var(--text-06)',
              border: '1px solid var(--text-10)',
              borderRadius: 0,
              cursor: 'pointer',
              fontSize: 10,
              lineHeight: 1,
              flexShrink: 0,
            }}
          >
            ‹
          </button>

          {/* Current theme name */}
          <div
            className="font-bold text-center"
            style={{
              fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, monospace',
              fontSize: 'clamp(7px, 2.2vw, 9px)',
              letterSpacing: '0.12em',
              color: THEMES[themeIdx].teal,
              minWidth: 44,
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}
          >
            {THEMES[themeIdx].label}
          </div>

          {/* Next arrow */}
          <button
            onClick={() => cycleTheme(1)}
            className="flex items-center justify-center no-select"
            style={{
              width: 18, height: 18,
              color: 'var(--text-50)',
              background: 'var(--text-06)',
              border: '1px solid var(--text-10)',
              borderRadius: 0,
              cursor: 'pointer',
              fontSize: 10,
              lineHeight: 1,
              flexShrink: 0,
            }}
          >
            ›
          </button>
        </div>

        {/* Dot pagination — 35 dots split into 3 rows */}
        <div className="flex flex-col items-center gap-[3px] mt-1.5">
          {[0, 1, 2].map((row) => {
            const perRow = 12
            const start = row * perRow
            const slice = THEMES.slice(start, start + perRow)
            return (
              <div key={row} className="flex items-center gap-[2px]">
                {slice.map((_, offset) => {
                  const i = start + offset
                  return (
                    <button
                      key={i}
                      onClick={() => {
                        setThemeIdx(i)
                        applyTheme(THEMES[i])
                        try { localStorage.setItem(THEME_STORAGE_KEY, THEMES[i].name) } catch { /**/ }
                        setThemeFlash(true)
                        setTimeout(() => setThemeFlash(false), 350)
                      }}
                      className="no-select"
                      style={{
                        width:        i === themeIdx ? 8 : 4,
                        height:       4,
                        borderRadius: 2,
                        background:   i === themeIdx ? THEMES[themeIdx].teal : 'var(--text-20)',
                        border:       'none',
                        padding:      0,
                        cursor:       'pointer',
                        transition:   'all 0.2s ease',
                        flexShrink:   0,
                      }}
                    />
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          RIGHT — COMPOUND SEARCH
          ══════════════════════════════════════════════════════════════ */}
      <div
        className="relative flex flex-col items-center justify-center overflow-visible"
        style={{ minHeight: 'clamp(72px, 20vw, 92px)', padding: '0 6px' }}
      >
        {/* Label */}
        <div
          className="text-[7px] font-bold tracking-[0.22em] uppercase mb-1.5"
          style={{ fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, monospace', color: 'var(--text-45)' }}
        >
          FIND
        </div>

        {/* Search input */}
        <div className="relative w-full">
          <div
            className="flex items-center"
            style={{
              border:     `1px solid ${searchOpen ? 'var(--text-35)' : 'var(--text-15)'}`,
              background: searchOpen ? 'var(--text-06)' : 'var(--text-04)',
              transition: 'all 0.2s ease',
              padding:    '3px 6px',
              gap:        4,
            }}
          >
            {/* Search icon */}
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="var(--text-40)" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>

            <input
              ref={searchRef}
              type="text"
              value={searchVal}
              onChange={e => {
                setSearchVal(e.target.value)
                setSearchOpen(e.target.value.length > 0)
              }}
              onFocus={() => setSearchOpen(searchVal.length > 0)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
              placeholder="Compound…"
              className="bg-transparent outline-none text-[var(--white)] w-full"
              style={{
                fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, monospace',
                // Must be 16px+ — iOS Safari zooms in on any input under 16px.
                // We visually scale it down with transform so it looks small in the bar
                // while the actual font-size stays ≥16px to block the zoom trigger.
                fontSize:   '16px',
                transform:  'scale(0.6)',
                transformOrigin: 'left center',
                letterSpacing: '0.06em',
                color:      'var(--text-90)',
                width:      '167%',  // compensate for 0.6 scale so it fills the container
                minWidth:   0,
              }}
            />

            {/* Clear button */}
            {searchVal && (
              <button
                onMouseDown={e => { e.preventDefault(); setSearchVal(''); setSearchOpen(false) }}
                className="shrink-0 no-select"
                style={{
                  color: 'var(--text-35)',
                  background: 'none', border: 'none',
                  padding: 0, cursor: 'pointer',
                  lineHeight: 1, fontSize: 10,
                }}
              >
                ×
              </button>
            )}
          </div>

          {/* Dropdown results — fixed position so it escapes overflow:hidden */}
          {searchOpen && (() => {
            const query = searchVal.toLowerCase()
            const matches = compounds.filter(c =>
              c.name.toLowerCase().includes(query) ||
              c.sub.toLowerCase().includes(query) ||
              c.category.toLowerCase().includes(query)
            ).slice(0, 8)

            if (matches.length === 0) return null

            return (
              <div
                className="absolute left-0 right-0 z-[200]"
                style={{
                  top:        '100%',
                  marginTop:  2,
                  background: 'var(--bg)',
                  border:     '1px solid var(--text-20)',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  maxHeight:  '60vh',
                  overflowY:  'auto',
                  boxShadow:  '0 8px 32px rgba(0,0,0,0.25)',
                }}
              >
                {matches.map((c, i) => (
                  <button
                    key={c.name}
                    onMouseDown={e => {
                      e.preventDefault()
                      setSearchVal('')
                      setSearchOpen(false)
                      onCompoundSelect?.(c.name)
                    }}
                    className="w-full text-left no-select"
                    style={{
                      padding:      '9px 10px',
                      borderBottom: i < matches.length - 1 ? '1px solid var(--text-06)' : 'none',
                      background:   'transparent',
                      border_:      'none',
                      cursor:       'pointer',
                      display:      'block',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--text-06)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <div
                      style={{
                        fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, monospace',
                        fontSize:   11,
                        fontWeight: 700,
                        color: 'var(--white)',
                        letterSpacing: '0.06em',
                        marginBottom: 1,
                      }}
                    >
                      {c.name}
                    </div>
                    <div
                      style={{
                        fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, monospace',
                        fontSize:   9,
                        color:      'var(--text-40)',
                        letterSpacing: '0.04em',
                        overflow:   'hidden',
                        whiteSpace: 'nowrap',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {c.category}
                    </div>
                  </button>
                ))}
              </div>
            )
          })()}
        </div>
      </div>

    </div>
  )
}
