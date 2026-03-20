'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Header } from '@/components/header'
import { Manifesto } from '@/components/manifesto'
import { BeginnerManifesto } from '@/components/beginner-manifesto'
import { StatsBar } from '@/components/stats-bar'
import { CompoundCard } from '@/components/compound-card'
import { BeginnerCompoundCard } from '@/components/beginner-compound-card'
import { StackCalculator } from '@/components/stack-calculator'
import { PKDashboard } from '@/components/pk-dashboard'
import { ProtocolBenchmarker } from '@/components/protocol-benchmarker'
import { ReconCalculator } from '@/components/recon-calculator'
import { BioIdentityOracle } from '@/components/bio-identity-oracle'
import { ModeSelector } from '@/components/mode-selector'
import { PWAInstallBanner } from '@/components/pwa-install-banner'
import { Footer } from '@/components/footer'
import { CategoryFilter } from '@/components/category-filter'
import { compounds } from '@/lib/compounds'

type Mode = 'advanced' | 'beginner'
type AppPhase = 'selector' | 'entering' | 'active' | 'leaving'

const TOOL_NAMES: Record<string, string> = {
  stack:       'STACK CALCULATOR',
  pk:          'PK DASHBOARD',
  benchmarker: 'PROTOCOL BENCHMARKER',
  recon:       'RECONSTITUTION CALCULATOR',
  oracle:      'BIO-IDENTITY ORACLE',
}

const BEGINNER_TOOL_NAMES_MAP: Record<string, string> = {
  stack:       'COMBO CHECKER',
  pk:          'LEVEL TRACKER',
  benchmarker: 'DOSE FINDER',
  recon:       'MIXING GUIDE',
  oracle:      'BLOOD READER',
}

const BEGINNER_TOOL_NAMES = {
  stack:       { title: 'THE COMBO CHECKER',  subtitle: 'Find out which compounds work well together' },
  pk:          { title: 'THE LEVEL TRACKER',  subtitle: 'See how long a compound stays active in your body' },
  benchmarker: { title: 'THE DOSE FINDER',    subtitle: 'Check if your dose is safe and appropriate' },
  recon:       { title: 'THE MIXING GUIDE',   subtitle: 'Calculate exactly how to mix and draw your dose' },
  oracle:      { title: 'THE BLOOD READER',   subtitle: 'Understand your blood test results simply' },
}

const CATEGORIES = [
  'All',
  'Healing',
  'GH & Muscle',
  'Fat Loss',
  'Performance',
  'Longevity',
  'Immune',
  'Cognitive',
  'Sexual & Aesthetic',
] as const
type Category = typeof CATEGORIES[number]

function matchesCategory(compound: typeof compounds[0], category: Category): boolean {
  if (category === 'All') return true
  return compound.uiCategory === category
}

function ToolDivider({ active = false }: { active?: boolean }) {
  return (
    <div
      className="transition-all duration-300"
      style={{
        background: active
          ? 'linear-gradient(90deg, transparent, var(--text-90), transparent)'
          : 'linear-gradient(90deg, transparent, var(--border2), transparent)',
        boxShadow: active ? '0 0 8px var(--text-40)' : 'none',
        height: active ? '2px' : '1px',
      }}
    />
  )
}

// Staggered section variants for cinematic entrance
const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.18,
      delayChildren: 0.1,
    },
  },
}

const sectionVariants = {
  hidden: { opacity: 0, y: 30, filter: 'blur(12px)' },
  visible: {
    opacity: 1, y: 0, filter: 'blur(0px)',
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
  },
}

export default function PlanXPeptides() {
  const [mode,             setMode]             = useState<Mode | null>(null)
  const [phase,            setPhase]            = useState<AppPhase>('selector')
  const [openCompound,     setOpenCompound]     = useState<string | null>(null)
  const [openTool,         setOpenTool]         = useState<string | null>(null)
  const [visitedCompounds, setVisitedCompounds] = useState<Set<string>>(new Set())
  const [selectedCategory, setSelectedCategory] = useState<Category>('All')
  const [entryBlur,        setEntryBlur]        = useState(20)
  const [entryOpacity,     setEntryOpacity]     = useState(0)

  // Load persisted mode
  useEffect(() => {
    try {
      const shouldSave = localStorage.getItem('planx_save_mode') === 'true'
      const saved = localStorage.getItem('planx_mode') as Mode | null
      if (shouldSave && (saved === 'advanced' || saved === 'beginner')) {
        setMode(saved)
        setPhase('entering')
      } else {
        setMode(null)
        setPhase('selector')
      }
      const visitedJson = sessionStorage.getItem('planx_visited_compounds')
      if (visitedJson) {
        setVisitedCompounds(new Set(JSON.parse(visitedJson) as string[]))
      }
    } catch {
      setMode(null)
      setPhase('selector')
    }
  }, [])

  // Cinematic entrance — synced to 3s Neural Portal animation.
  // ModeSelector fires onSelect (via onAnimationComplete) at exactly t=3s.
  // We start materializing immediately; blur 20→0px, opacity 0→1 over 1.5s.
  useEffect(() => {
    if (phase !== 'entering') return
    const duration = 1500
    const steps    = 40
    const stepMs   = duration / steps
    let step = 0

    const iv = setInterval(() => {
      step++
      const progress = step / steps
      const eased = 1 - Math.pow(1 - progress, 3)  // ease-out cubic
      setEntryBlur(20 * (1 - eased))
      setEntryOpacity(eased)
      if (step >= steps) {
        clearInterval(iv)
        setEntryBlur(0)
        setEntryOpacity(1)
        setPhase('active')
      }
    }, stepMs)

    return () => clearInterval(iv)
  }, [phase])

  const handleModeSelected = useCallback((m: Mode) => {
    setMode(m)
    setEntryBlur(20)
    setEntryOpacity(0)
    setPhase('entering')
    setOpenCompound(null)
    setOpenTool(null)
  }, [])

  const handleModeSelectButton = useCallback(() => {
    // Header fires 1s fade, then calls this
    setPhase('selector')
    setMode(null)
    setEntryBlur(20)
    setEntryOpacity(0)
  }, [])

  const handleCompoundToggle = useCallback((name: string) => {
    setOpenCompound(prev => prev === name ? null : name)
    setVisitedCompounds(prev => {
      const next = new Set(prev)
      next.add(name)
      try { sessionStorage.setItem('planx_visited_compounds', JSON.stringify([...next])) } catch {}
      return next
    })
  }, [])

  const headerContext = useMemo(() => {
    if (openCompound) return openCompound.toUpperCase()
    if (openTool) return mode === 'beginner' ? (BEGINNER_TOOL_NAMES_MAP[openTool] || 'TOOL ACTIVE') : (TOOL_NAMES[openTool] || 'TOOL ACTIVE')
    return mode === 'beginner' ? 'STARTER MODE' : 'RESEARCH MODE'
  }, [openCompound, openTool, mode])

  const filteredCompounds = useMemo(() => {
    return compounds.filter(c => matchesCategory(c, selectedCategory))
  }, [selectedCategory])

  const isBeginner = mode === 'beginner'

  const handleCompoundSelect = useCallback((name: string) => {
    setSelectedCategory('All')
    setOpenCompound(name)

    // Reset any browser zoom that may have occurred from tapping the search input.
    // Works by briefly setting maximum-scale=1 (snaps viewport back to 1x),
    // then immediately restoring maximum-scale=5 so pinch-zoom still works.
    const metaViewport = document.querySelector('meta[name="viewport"]')
    if (metaViewport) {
      metaViewport.setAttribute('content',
        'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, viewport-fit=cover'
      )
      // Restore after a single frame so pinch-zoom is not permanently disabled
      requestAnimationFrame(() => {
        metaViewport.setAttribute('content',
          'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=5, user-scalable=yes, viewport-fit=cover'
        )
      })
    }

    // Scroll to compound after layout settles
    setTimeout(() => {
      const el = document.getElementById(`compound-${name.replace(/[^a-zA-Z0-9]/g, '-')}`)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 80)
  }, [])

  // ── PHASE: SELECTOR ──────────────────────────────────────────────────────────
  if (phase === 'selector' || mode === null) {
    return (
      <PWAInstallBanner>
        <ModeSelector onSelect={handleModeSelected} />
      </PWAInstallBanner>
    )
  }

  // ── PHASE: ENTERING / ACTIVE ──────────────────────────────────────────────────
  const isEntering = phase === 'entering'

  return (
    <PWAInstallBanner>
    <div
      className="min-h-screen bg-[var(--bg)]"
      style={{
        opacity:        isEntering ? entryOpacity : 1,
        backdropFilter: isEntering ? `blur(${entryBlur}px)` : 'none',
        WebkitBackdropFilter: isEntering ? `blur(${entryBlur}px)` : 'none',
        transition: isEntering ? 'none' : 'opacity 0.3s ease',
        pointerEvents: isEntering && entryOpacity < 0.5 ? 'none' : 'auto',
      }}
    >
      {/* Header always rendered */}
      <Header
        mode={mode}
        onModeSelect={handleModeSelectButton}
        contextLabel={headerContext}
      />

      {/* Staggered cinematic body */}
      <motion.div
        variants={containerVariants}
        initial={isEntering ? 'hidden' : 'visible'}
        animate="visible"
      >
        {/* Welcome / Manifesto */}
        <motion.div variants={sectionVariants}>
          {isBeginner ? <BeginnerManifesto /> : <Manifesto />}
        </motion.div>

        {/* Command Bar */}
        <motion.div variants={sectionVariants}>
          <StatsBar
            viewedCount={visitedCompounds.size}
            totalCount={compounds.length}
            compounds={compounds}
            mode={mode}
            onCompoundSelect={handleCompoundSelect}
          />
        </motion.div>

        {/* Body content */}
        <motion.div variants={sectionVariants}>
          <div className="px-5 pt-7 pb-3.5 flex items-baseline gap-2.5">
            <h2 className="font-mono text-[11px] text-[var(--teal)] tracking-[0.18em] uppercase">
              {isBeginner ? 'Compound Guide' : 'Compound Catalogue'}
            </h2>
            <span className="font-mono text-[10px] text-[var(--muted)] tracking-wider">
              {filteredCompounds.length} compounds — tap to expand
            </span>
          </div>

          <CategoryFilter
            categories={CATEGORIES}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />

          <div className="px-3.5 pb-10 flex flex-col gap-2">
            {filteredCompounds.map((compound, index) =>
              isBeginner ? (
                <div key={compound.name} id={`compound-${compound.name.replace(/[^a-zA-Z0-9]/g, '-')}`}>
                  <BeginnerCompoundCard
                    compound={compound}
                    index={index}
                    isOpen={openCompound === compound.name}
                    onToggle={handleCompoundToggle}
                    isVisited={visitedCompounds.has(compound.name)}
                  />
                </div>
              ) : (
                <div key={compound.name} id={`compound-${compound.name.replace(/[^a-zA-Z0-9]/g, '-')}`}>
                  <CompoundCard
                    compound={compound}
                    index={index}
                    isOpen={openCompound === compound.name}
                    onToggle={handleCompoundToggle}
                    isVisited={visitedCompounds.has(compound.name)}
                  />
                </div>
              )
            )}
          </div>
        </motion.div>

        {/* Tools section */}
        <motion.div variants={sectionVariants}>
          <div className="px-5 pt-2 pb-1">
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-[var(--border)]" />
              <span className="font-mono text-[9px] text-[var(--teal)] tracking-[0.22em] uppercase px-2">
                {isBeginner ? 'Your Tools' : 'Precision Tools'}
              </span>
              <div className="flex-1 h-px bg-[var(--border)]" />
            </div>
          </div>

          <ToolDivider active={openTool === 'stack'} />
          <div style={{ background: 'var(--bg2)' }}>
            <StackCalculator
              isExpanded={openTool === 'stack'}
              onToggle={() => setOpenTool(prev => prev === 'stack' ? null : 'stack')}
              beginnerName={isBeginner ? BEGINNER_TOOL_NAMES.stack : undefined}
            />
          </div>
          <ToolDivider active={openTool === 'stack'} />

          <ToolDivider active={openTool === 'pk'} />
          <div style={{ background: 'var(--bg)' }}>
            <PKDashboard
              isExpanded={openTool === 'pk'}
              onToggle={() => setOpenTool(prev => prev === 'pk' ? null : 'pk')}
              beginnerName={isBeginner ? BEGINNER_TOOL_NAMES.pk : undefined}
            />
          </div>
          <ToolDivider active={openTool === 'pk'} />

          <ToolDivider active={openTool === 'benchmarker'} />
          <div style={{ background: 'var(--bg2)' }}>
            <ProtocolBenchmarker
              isExpanded={openTool === 'benchmarker'}
              onToggle={() => setOpenTool(prev => prev === 'benchmarker' ? null : 'benchmarker')}
              beginnerName={isBeginner ? BEGINNER_TOOL_NAMES.benchmarker : undefined}
            />
          </div>
          <ToolDivider active={openTool === 'benchmarker'} />

          <ToolDivider active={openTool === 'recon'} />
          <div style={{ background: 'var(--bg)' }}>
            <ReconCalculator
              isExpanded={openTool === 'recon'}
              onToggle={() => setOpenTool(prev => prev === 'recon' ? null : 'recon')}
              beginnerName={isBeginner ? BEGINNER_TOOL_NAMES.recon : undefined}
            />
          </div>
          <ToolDivider active={openTool === 'recon'} />

          <ToolDivider active={openTool === 'oracle'} />
          <div style={{ background: 'var(--bg2)' }}>
            <BioIdentityOracle
              isExpanded={openTool === 'oracle'}
              onToggle={() => setOpenTool(prev => prev === 'oracle' ? null : 'oracle')}
              beginnerName={isBeginner ? BEGINNER_TOOL_NAMES.oracle : undefined}
            />
          </div>
          <ToolDivider active={openTool === 'oracle'} />

          <Footer />
        </motion.div>
      </motion.div>
    </div>

    </PWAInstallBanner>
  )
}
