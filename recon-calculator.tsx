'use client'

import { useState, useMemo } from 'react'
import { ChevronDown, ChevronUp, RotateCcw, Info } from 'lucide-react'
import { resetFeedback } from '@/lib/feedback'

type SyringeSize = 30 | 50 | 100

export function ReconCalculator({ isExpanded, onToggle, beginnerName }: { isExpanded: boolean; onToggle: () => void; beginnerName?: { title: string; subtitle: string } }) {
  const [showHelp, setShowHelp] = useState(false)
  const [syringeSize, setSyringeSize] = useState<SyringeSize>(100)
  const [vialUnit, setVialUnit] = useState<'mg' | 'iu'>('mg')
  const [peptideAmount, setPeptideAmount] = useState('')
  const [bacWater, setBacWater] = useState('')
  const [desiredDose, setDesiredDose] = useState('')

  // Dose unit label — always mcg when vial is mg, IU when vial is IU
  const doseUnit = vialUnit === 'mg' ? 'mcg' : 'IU'

  const calculation = useMemo(() => {
    const peptide = parseFloat(peptideAmount)
    const water = parseFloat(bacWater)
    const dose = parseFloat(desiredDose)

    if (!peptide || !water || !dose || peptide <= 0 || water <= 0 || dose <= 0) {
      return null
    }

    // Convert vial amount to mcg base (1 mg = 1000 mcg)
    const peptideMcg = vialUnit === 'mg' ? peptide * 1000 : peptide

    // Concentration = mcg per mL
    const concentration = peptideMcg / water

    // Volume needed in mL for the desired dose
    const volumeMl = dose / concentration

    // Volume in syringe units — on ALL insulin syringes, 1 unit = 0.01 mL
    // So units = volumeMl / 0.01 = volumeMl * 100
    const volumeUnits = Math.round(volumeMl * 100 * 10) / 10

    // Total doses the vial contains
    const totalUses = Math.floor(peptideMcg / dose)

    // Gauge fill — fraction of the syringe capacity used
    const gaugeFraction = Math.min(volumeMl / (syringeSize * 0.01), 1)

    return {
      concentration: Math.round(concentration * 100) / 100,
      volumeMl: Math.round(volumeMl * 10000) / 10000,
      volumeMlDisplay: Math.round(volumeMl * 1000) / 1000,
      volumeUnits,
      totalUses,
      gaugeFraction,
      isValid: volumeMl > 0 && volumeMl <= (syringeSize * 0.01),
      overCapacity: volumeMl > (syringeSize * 0.01),
    }
  }, [peptideAmount, bacWater, desiredDose, vialUnit, syringeSize])

  const reset = () => {
    setPeptideAmount('')
    setBacWater('')
    setDesiredDose('')
    resetFeedback()
  }

  // 100 increments of 0.01mL each, major tick every 0.1mL
  const syringeIncrements = useMemo(() => {
    const marks: { ml: number; major: boolean }[] = []
    for (let i = 0; i <= 100; i++) {
      marks.push({
        ml: Math.round(i * 0.01 * 1000) / 1000,
        major: i % 10 === 0,
      })
    }
    return marks
  }, [])

  const fillPct = calculation ? calculation.gaugeFraction : 0
  const markerPct = calculation && calculation.isValid
    ? Math.min(calculation.gaugeFraction, 1)
    : null

  return (
    <section className="bg-gradient-to-b from-[var(--bg)] to-[var(--bg2)]">
      {/* Header */}
      <div className="w-full px-5 py-5 flex items-center justify-between no-select">
        <button
          onClick={onToggle}
          className="flex items-center gap-4 flex-1 text-left"
          style={{ WebkitTapHighlightColor: 'transparent' }}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'rgba(21,101,167,0.2)', border: '1.5px solid rgba(21,101,167,0.6)', boxShadow: '0 0 12px rgba(21,101,167,0.3)' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1565A7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4.5 3h15M6 3v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V3M6 14h12" />
            </svg>
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[15px] text-[var(--white)] tracking-widest uppercase font-bold">{beginnerName ? beginnerName.title : 'RECONSTITUTION CALCULATOR'}</span>
              <button onClick={(e) => { e.stopPropagation(); setShowHelp(h => !h) }} className="no-select shrink-0" style={{ color: showHelp ? '#4ADE80' : 'rgba(74,222,128,0.6)' }}>
                <Info className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-0.5">
              <span className="text-[12px] font-medium" style={{ color: '#1565A7' }}>{beginnerName ? beginnerName.subtitle : 'Calculate precise draw volumes'}</span>
            </div>
          </div>
        </button>
        <button onClick={onToggle} className="shrink-0 pl-3 no-select">
          {isExpanded
            ? <ChevronUp className="w-5 h-5" style={{ color: '#1565A7' }} />
            : <ChevronDown className="w-5 h-5" style={{ color: '#1565A7' }} />
          }
        </button>
      </div>

      {/* Help Panel */}
      {showHelp && (
        <div className="mx-5 mb-3 p-3.5 rounded-xl animate-fade-up" style={{ background: 'rgba(21,101,167,0.07)', border: '1px solid rgba(21,101,167,0.25)' }}>
          <div className="font-mono text-[9px] tracking-widest uppercase mb-2 font-bold" style={{ color: '#4A90D9' }}>HOW TO USE</div>
          <ol className="space-y-1.5 text-[12px] text-[var(--silver)] leading-relaxed list-none">
            <li><span className="font-bold mr-1.5" style={{ color: '#4A90D9' }}>1.</span>Select mg or IU depending on your vial label.</li>
            <li><span className="font-bold mr-1.5" style={{ color: '#4A90D9' }}>2.</span>Choose your syringe size (30, 50, or 100 units per mL).</li>
            <li><span className="font-bold mr-1.5" style={{ color: '#4A90D9' }}>3.</span>Enter the total peptide in the vial and how much BAC water you added.</li>
            <li><span className="font-bold mr-1.5" style={{ color: '#4A90D9' }}>4.</span>Enter your desired dose in mcg (or IU). Example: 250 mcg for BPC-157.</li>
            <li><span className="font-bold mr-1.5" style={{ color: '#4A90D9' }}>5.</span>The calculator shows exactly how many units to draw and the mL equivalent.</li>
            <li><span className="font-bold mr-1.5" style={{ color: '#4A90D9' }}>6.</span>The syringe gauge below highlights your exact draw position on the barrel.</li>
          </ol>
        </div>
      )}

      {isExpanded && (
        <div className="px-5 pb-6 space-y-5">

          {/* Syringe Size */}
          <div>
            <div className="font-mono text-[9px] text-[var(--white)] tracking-widest uppercase font-semibold mb-2">
              SYRINGE SIZE
            </div>
            <div className="flex gap-2">
              {([30, 50, 100] as const).map((size) => (
                <button
                  key={size}
                  onClick={() => setSyringeSize(size)}
                  className={`flex-1 py-2.5 rounded-lg border text-[13px] font-medium transition-all ${
                    syringeSize === size
                      ? 'bg-[var(--surface)] border-[var(--teal-dim)] text-[var(--white)]'
                      : 'bg-[var(--bg3)] border-[var(--border)] text-[var(--white)]'
                  }`}
                >
                  {size === 30 ? '0.3 mL' : size === 50 ? '0.5 mL' : '1.0 mL'}
                </button>
              ))}
            </div>
            <div className="mt-1.5 text-[10px] text-[var(--silver)]">
              {syringeSize === 30 && '0.3 mL capacity — 30 units total'}
              {syringeSize === 50 && '0.5 mL capacity — 50 units total'}
              {syringeSize === 100 && '1.0 mL capacity — 100 units total'}
            </div>
          </div>

          {/* Vial Details */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-4">
            <div className="font-mono text-[9px] text-[var(--white)] tracking-widest uppercase border-b border-[var(--border)] pb-2 font-semibold">
              VIAL DETAILS
            </div>

            {/* mg / IU Toggle */}
            <div className="flex gap-2">
              <button
                onClick={() => { setVialUnit('mg'); setDesiredDose('') }}
                className={`px-4 py-2 rounded-lg border text-[13px] font-medium transition-all ${
                  vialUnit === 'mg'
                    ? 'bg-[var(--teal-glow)] border-[var(--teal-dim)] text-[var(--teal)]'
                    : 'bg-[var(--bg3)] border-[var(--border)] text-[var(--white)]'
                }`}
              >
                mg
              </button>
              <button
                onClick={() => { setVialUnit('iu'); setDesiredDose('') }}
                className={`px-4 py-2 rounded-lg border text-[13px] font-medium transition-all ${
                  vialUnit === 'iu'
                    ? 'bg-[var(--teal-glow)] border-[var(--teal-dim)] text-[var(--teal)]'
                    : 'bg-[var(--bg3)] border-[var(--border)] text-[var(--white)]'
                }`}
              >
                IU
              </button>
            </div>

            {/* Peptide Amount */}
            <div>
              <label className="text-[11px] text-[var(--teal)] block mb-1.5">
                Peptide amount in vial
              </label>
              <div className="relative">
                <input
                  type="number"
                  inputMode="decimal"
                  value={peptideAmount}
                  onChange={(e) => setPeptideAmount(e.target.value)}
                  placeholder="e.g. 5"
                  className="w-full bg-[var(--bg3)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--white)] text-[15px] pr-12 focus:outline-none focus:border-[var(--teal-dim)]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--silver)] text-[13px] font-medium">
                  {vialUnit}
                </span>
              </div>
            </div>

            {/* BAC Water */}
            <div>
              <label className="text-[11px] text-[var(--teal)] block mb-1.5">
                BAC water added
              </label>
              <div className="relative">
                <input
                  type="number"
                  inputMode="decimal"
                  value={bacWater}
                  onChange={(e) => setBacWater(e.target.value)}
                  placeholder="e.g. 2"
                  className="w-full bg-[var(--bg3)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--white)] text-[15px] pr-12 focus:outline-none focus:border-[var(--teal-dim)]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--silver)] text-[13px] font-medium">
                  mL
                </span>
              </div>
            </div>

            {/* Desired Dose — always in mcg or IU */}
            <div>
              <label className="text-[11px] text-[var(--teal)] block mb-1.5">
                Desired dose per injection
              </label>
              <div className="relative">
                <input
                  type="number"
                  inputMode="decimal"
                  value={desiredDose}
                  onChange={(e) => setDesiredDose(e.target.value)}
                  placeholder={vialUnit === 'mg' ? 'e.g. 250' : 'e.g. 100'}
                  className="w-full bg-[var(--bg3)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--white)] text-[15px] pr-16 focus:outline-none focus:border-[var(--teal-dim)]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--teal)] text-[13px] font-bold">
                  {doseUnit}
                </span>
              </div>
              <div className="mt-1 text-[10px] text-[var(--silver)]">
                {vialUnit === 'mg'
                  ? 'Enter in micrograms — e.g. 250 mcg, 500 mcg'
                  : 'Enter in International Units — e.g. 100 IU, 200 IU'}
              </div>
            </div>
          </div>

          {/* Results Card */}
          <div className="bg-[var(--bg3)] border border-[var(--border)] rounded-xl p-4">
            <div className="space-y-2.5">

              {/* Concentration */}
              {calculation && (
                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border)]">
                  <span className="text-[var(--silver)] text-[12px]">Concentration:</span>
                  <span className="text-[var(--white)] text-[13px] font-mono font-medium">
                    {calculation.concentration} {doseUnit}/mL
                  </span>
                </div>
              )}

              {/* Draw Amount — mL primary for UK users */}
              <div className="flex items-center justify-between">
                <span className="text-[var(--white)] text-[14px] font-medium">Draw amount:</span>
                <div className="text-right">
                  <span className={`text-[22px] font-bold block leading-tight ${calculation?.isValid ? 'text-[var(--teal)]' : 'text-[var(--white)]'}`}>
                    {calculation ? `${calculation.volumeMlDisplay} mL` : '—'}
                  </span>
                  {calculation && (
                    <span className="text-[13px] text-[var(--silver)]">
                      = {calculation.volumeUnits} units
                    </span>
                  )}
                </div>
              </div>

              {/* Total uses */}
              <div className="flex items-center justify-between pt-1 border-t border-[var(--border)]">
                <span className="text-[var(--silver)] text-[13px]">Vial contains:</span>
                <span className="text-[var(--white)] text-[15px] font-medium">
                  {calculation ? `${calculation.totalUses} doses` : '—'}
                </span>
              </div>

              {/* Over capacity warning */}
              {calculation?.overCapacity && (
                <div className="text-[#E05252] text-[12px] pt-1">
                  ⚠ Draw volume exceeds syringe capacity — increase BAC water or reduce dose
                </div>
              )}
            </div>
          </div>

          {/* Syringe Gauge */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4">
            <div className="font-mono text-[9px] text-[var(--white)] tracking-widest uppercase font-semibold mb-3">
              SYRINGE GAUGE — {syringeSize === 30 ? '0.3' : syringeSize === 50 ? '0.5' : '1.0'} mL BARREL
            </div>

            {/* Barrel */}
            <div className="relative h-10 bg-[var(--bg3)] rounded-sm border border-[var(--border)]" style={{ overflow: 'visible' }}>

              {/* Teal fill */}
              <div
                className="absolute top-0 left-0 h-full transition-all duration-500 rounded-l-sm"
                style={{
                  width: `${fillPct * 100}%`,
                  background: 'rgba(27,158,142,0.4)',
                  overflow: 'hidden',
                }}
              />

              {/* Tick marks — 10 major, 100 minor */}
              {Array.from({ length: 101 }, (_, i) => {
                if (i === 0) return null
                const major = i % 10 === 0
                return (
                  <div key={i} className="absolute top-0 pointer-events-none" style={{ left: `${i}%` }}>
                    <div style={{
                      width: '1px',
                      height: major ? '16px' : '7px',
                      background: major ? 'rgba(143,160,176,0.7)' : 'rgba(143,160,176,0.2)',
                    }} />
                  </div>
                )
              })}

              {/* Dose marker */}
              {markerPct !== null && calculation && (
                <>
                  <div
                    className="absolute top-0 h-full transition-all duration-500"
                    style={{
                      left: `${markerPct * 100}%`,
                      width: '2px',
                      background: 'var(--teal)',
                      boxShadow: '0 0 6px var(--teal)',
                    }}
                  />
                  <div
                    className="absolute -top-7 transition-all duration-500"
                    style={{
                      left: `${markerPct * 100}%`,
                      transform: (markerPct * 100) > 80 ? 'translateX(-100%)' : 'translateX(-50%)',
                    }}
                  >
                    <div className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap" style={{ background: 'var(--teal)', color: '#000' }}>
                      {calculation.volumeMlDisplay} mL
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* mL scale labels */}
            <div className="flex justify-between mt-1.5 px-0.5">
              {Array.from({ length: 11 }, (_, i) => {
                const ml = ((syringeSize * 0.01) / 10) * i
                return (
                  <span key={i} className="text-[9px] text-[var(--silver)] select-none">
                    {ml.toFixed(2).replace(/\.?0+$/, '') || '0'}
                  </span>
                )
              })}
            </div>
            <div className="text-[9px] text-[var(--silver)] mt-0.5 pl-0.5 font-medium">mL</div>

            {/* Units scale */}
            <div className="mt-3 pt-2.5 border-t border-[var(--border)]">
              <div className="font-mono text-[9px] text-[var(--silver)] tracking-widest uppercase mb-1 font-semibold">
                UNITS (1 unit = 0.01 mL on all insulin syringes)
              </div>
              <div className="flex justify-between px-0.5">
                {Array.from({ length: 11 }, (_, i) => (
                  <span key={i} className="text-[9px] text-[var(--silver)]">
                    {Math.round((i / 10) * syringeSize)}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Reset */}
          <button
            onClick={reset}
            className="w-full py-2.5 bg-[var(--surface)] border border-[var(--border)] rounded-lg text-[12px] text-[var(--white)] font-medium flex items-center justify-center gap-2 active:bg-[var(--bg3)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      )}
    </section>
  )
}
