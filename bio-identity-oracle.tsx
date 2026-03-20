'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, Info, Dna, AlertTriangle } from 'lucide-react'
import { haptic } from '@/lib/feedback'

// ─── UK Units & Thresholds ────────────────────────────────────────────────────

interface Marker {
  key: string
  label: string
  unit: string
  placeholder: string
  category: 'metabolic' | 'growth' | 'systemic' | 'subjective'
  low: number       // below this = low
  optimal: [number, number]
  high: number      // above optimal[1] = high, above this = critical
  critical: number
  isSubjective?: boolean
}

const MARKERS: Marker[] = [
  // Metabolic — UK units
  { key: 'glucose',   label: 'Fasted Glucose', unit: 'mmol/L', placeholder: 'e.g. 4.8', category: 'metabolic', low: 3.5,  optimal: [3.9, 5.5],  high: 5.6,  critical: 7.0 },
  { key: 'hba1c',     label: 'HbA1c',          unit: '%',      placeholder: 'e.g. 5.2', category: 'metabolic', low: 3.5,  optimal: [4.0, 5.6],  high: 5.7,  critical: 6.5 },
  // Growth — UK units
  { key: 'igf1',      label: 'IGF-1',          unit: 'nmol/L', placeholder: 'e.g. 22',  category: 'growth',   low: 10,   optimal: [15, 35],     high: 36,   critical: 50  },
  { key: 'prolactin', label: 'Prolactin',      unit: 'mU/L',   placeholder: 'e.g. 200', category: 'growth',   low: 80,   optimal: [100, 350],   high: 351,  critical: 500 },
  // Systemic — U/L same in UK
  { key: 'ast',       label: 'AST (Liver)',    unit: 'U/L',    placeholder: 'e.g. 25',  category: 'systemic', low: 5,    optimal: [10, 40],     high: 41,   critical: 80  },
  { key: 'alt',       label: 'ALT (Liver)',    unit: 'U/L',    placeholder: 'e.g. 22',  category: 'systemic', low: 5,    optimal: [7, 56],      high: 57,   critical: 100 },
  { key: 'apob',      label: 'ApoB',           unit: 'mmol/L', placeholder: 'e.g. 0.9', category: 'systemic', low: 0.3,  optimal: [0.4, 0.9],   high: 1.0,  critical: 1.4 },
  // Subjective
  { key: 'clarity',   label: 'Mental Clarity', unit: '/10',    placeholder: '1–10',     category: 'subjective', low: 3, optimal: [7, 10],      high: 11,   critical: 11, isSubjective: true },
  { key: 'vitality',  label: 'Vitality',       unit: '/10',    placeholder: '1–10',     category: 'subjective', low: 3, optimal: [7, 10],      high: 11,   critical: 11, isSubjective: true },
]

const CATEGORIES = [
  { key: 'metabolic',  label: 'METABOLIC',    color: '#1B9E8E' },
  { key: 'growth',     label: 'GROWTH AXIS',  color: '#6C3483' },
  { key: 'systemic',   label: 'SYSTEMIC',     color: '#1565A7' },
  { key: 'subjective', label: 'SUBJECTIVE',   color: '#C8A84B' },
]

type Tier = 'low' | 'optimal' | 'high' | 'critical'

// ─── Knowledge Vault — Tiered response matrix ─────────────────────────────────

const VAULT = {
  clinical: {
    low:      'Markers are below physiological baseline. Baseline health check required before initiating any protocol.',
    optimal:  'Homeostasis achieved. Systemic stress is minimal. Protocol safety confirmed.',
    high:     'Elevated levels detected. Risk of metabolic interference rising. Monitor closely.',
    critical: 'CRITICAL: Markers exceed safety thresholds. Immediate cessation of all protocols advised.',
  },
  enhanced: {
    low:      'System is primed for receptor sensitivity. Nutrient partitioning is at absolute peak. Ideal entry point for protocol initiation.',
    optimal:  'Steady-state saturation confirmed. Growth signalling is currently maximised. Maintain protocol consistency.',
    high:     'Saturation peak reached. Diminishing returns are likely. Do not increase load — consolidate.',
    critical: 'Hyper-saturation detected. Pivot immediately to glucose disposal or full recovery phase.',
  },
  holistic: {
    low:      'System is in a rest-and-digest state. Mental clarity should be elevated. Use this window for cognitive protocols.',
    optimal:  'Mind-body alignment is synced. Cognitive focus is at optimal levels. The PlanX Realm is fully accessible.',
    high:     'Systemic noise detected. Potential for irritability or brain fog. A reset protocol is strongly suggested.',
    critical: 'Receptor burnout imminent. Sensory overload detected. A full dopamine detox is required before proceeding.',
  },
}

// ─── Per-marker detailed analysis ────────────────────────────────────────────

const DETAILED: Record<string, Record<Tier, { clinical: string; enhanced: string; holistic: string }>> = {
  glucose: {
    low: {
      clinical: 'Fasted glucose below 3.9 mmol/L indicates hypoglycaemic tendency. Assess adrenal function and cortisol rhythm. GH peptide protocols may exacerbate hypoglycaemic episodes.',
      enhanced: 'Sub-baseline glucose creates unpredictable energy availability. Nutrient timing windows must be tightly managed. Begin protocol only in a fed state until glucose stabilises.',
      holistic: 'Hypoglycaemic tendency signals adrenal stress and disrupted circadian rhythm. Prioritise consistent sleep, morning sunlight, and regular whole-food meals before any cognitive protocol.',
    },
    optimal: {
      clinical: 'Optimal fasting glucose confirmed. Insulin sensitivity is intact. No metabolic contraindications to protocol use.',
      enhanced: 'Glucose clearance capacity is confirmed. Nutrient partitioning windows are fully open. GH peptide protocols will produce maximal anabolic response.',
      holistic: 'Metabolic clarity at baseline. Neurological glucose supply is stable — conditions are optimal for cognitive performance and sustained focus.',
    },
    high: {
      clinical: 'Pre-diabetic range detected. Insulin resistance signal is present. Monitor HbA1c trend. Reduce refined carbohydrate load and implement 16:8 fasting protocol.',
      enhanced: 'GH peptide protocols must shift to strictly fasted injection windows. Consider MOTS-C or Retatrutide to improve glucose disposal. Fasted cardio 3x weekly will restore insulin sensitivity within 4–6 weeks.',
      holistic: 'Elevated fasting glucose indicates circadian disruption and cortisol dysregulation. Prioritise sleep architecture — 10pm lights-out, eliminate blue light after sunset.',
    },
    critical: {
      clinical: 'Diabetic threshold exceeded at this level. Immediate metabolic intervention is required. GLP-1 agonist or metformin protocol warranted. Discontinue all GH-axis compounds until stabilised.',
      enhanced: 'Glucose dysregulation at this level blunts GH pulse response and compromises nutrient partitioning entirely. All anabolic windows are closed. Restore insulin sensitivity before resuming any protocol.',
      holistic: 'Chronic hyperglycaemia drives neuroinflammation and suppresses dopaminergic tone. Implement a full dopamine reset: 72-hour digital detox, cold exposure, and elimination of processed carbohydrates.',
    },
  },
  hba1c: {
    low: { clinical: 'HbA1c below range — assess for haemolytic conditions.', enhanced: 'Sub-baseline HbA1c may indicate accelerated red cell turnover. Confirm via full blood count before protocol initiation.', holistic: 'Unusually low HbA1c warrants investigation of haematological health. Foundational health must precede performance optimisation.' },
    optimal: { clinical: 'HbA1c confirms healthy 3-month glycaemic average. Long-term metabolic health indicators are favourable.', enhanced: 'Chronic glucose regulation confirmed optimal. Compound protocols will operate at maximum efficiency across the full 3-month window.', holistic: 'Stable glycaemic environment supports consistent neurotransmitter synthesis. The neurological foundation is solid.' },
    high: { clinical: 'HbA1c in pre-diabetic range. 3-month trend is concerning. Lifestyle modification and quarterly monitoring required.', enhanced: 'Pre-diabetic HbA1c will reduce GH pulse amplitude. Berberine 500mg 3x daily or Retatrutide micro-dosing will restore insulin sensitivity.', holistic: 'Glycaemic stress at this level suppresses serotonin synthesis. Prioritise gut microbiome restoration — the gut-brain axis is the primary lever here.' },
    critical: { clinical: 'HbA1c confirms chronic hyperglycaemia over 3 months. Long-term vascular and renal risk is elevated. Medical intervention is non-negotiable.', enhanced: '3-month glycaemic average confirms sustained insulin resistance. Every GH-axis compound is operating at reduced efficacy. This is a metabolic ceiling — reset is the only path forward.', holistic: 'Chronic glycaemic burden correlates with reduced BDNF and impaired hippocampal neurogenesis. This is a systemic fire. Whole-system intervention required.' },
  },
  igf1: {
    low: { clinical: 'IGF-1 below optimal range. GH axis is underactive. Baseline assessment recommended before initiating GH peptide protocol.', enhanced: 'Sub-optimal IGF-1 confirms GH axis suppression. Maximum anabolic potential is severely limited. CJC-1295 No DAC + Ipamorelin is the immediate corrective measure.', holistic: 'Low IGF-1 correlates with neurotrophin deficiency and reduced BDNF. Cognitive fatigue and low vitality are expected. GH axis restoration is foundational.' },
    optimal: { clinical: 'IGF-1 within optimal physiological range. GH axis function is confirmed healthy.', enhanced: 'IGF-1 in the performance sweet spot. Anabolic signalling is operating at full capacity. Maintain protocol consistency.', holistic: 'Optimal IGF-1 supports hippocampal neurogenesis and BDNF production. The neurological and physiological systems are aligned — the PlanX Realm operating as intended.' },
    high: { clinical: 'IGF-1 above optimal range. Monitor for soft tissue changes, joint discomfort, and glucose intolerance. Reduce GH peptide frequency or dose.', enhanced: 'Above optimal window — approaching saturation. Near-maximal anabolic signal is being extracted. Maintain only if metabolic and liver markers are clean.', holistic: 'Elevated IGF-1 can amplify anxiety and reduce sleep depth. Cross-reference with Vitality and Mental Clarity. If both below 7, reduce GH protocol intensity.' },
    critical: { clinical: 'IGF-1 exceeds safe physiological ceiling. Acromegalic risk is real at sustained levels above 50 nmol/L. Organ stress must be monitored. Reduce or cease GH-axis protocol immediately.', enhanced: 'Saturation Peak confirmed. Receptor saturation has been reached — additional GH stimulation yields zero marginal anabolic benefit and increasing side-effect risk. This is the ceiling, not a target.', holistic: 'Supraphysiological IGF-1 creates a neurological paradox — initial cognitive enhancement reverses to Brain Fog at sustained high levels. If Mental Clarity is below 6, IGF-1 reduction is the primary intervention.' },
  },
  prolactin: {
    low: { clinical: 'Low prolactin — not typically concerning in isolation. Monitor dopaminergic tone.', enhanced: 'Sub-baseline prolactin suggests strong dopaminergic suppression. Androgenic environment is likely favourable.', holistic: 'Low prolactin reflects robust dopamine receptor sensitivity. Motivation and drive should be at elevated baseline levels.' },
    optimal: { clinical: 'Prolactin within normal range. Dopaminergic axis shows no suppression.', enhanced: 'Clean prolactin confirms no anabolic suppression from hyperprolactinaemia. The androgenic environment is unobstructed.', holistic: 'Dopaminergic regulation is intact. Reward circuitry, motivation, and libido are neurologically supported at baseline.' },
    high: { clinical: 'Mildly elevated prolactin. Common causes include stress, poor sleep, or dopamine antagonist exposure. Retest in 2 weeks fasted.', enhanced: 'Elevated prolactin partially blunts testosterone production. Low-dose P5P vitamin B6 or mucuna pruriens can restore dopaminergic suppression without pharmaceutical intervention.', holistic: 'Mild prolactin elevation signals dopamine system stress. Implement a 7-day dopamine fast — remove hedonic stimuli and allow receptor upregulation.' },
    critical: { clinical: 'Significantly elevated prolactin indicates hyperprolactinaemia. Suppresses testosterone/LH/FSH axis. Rule out pituitary microadenoma. Cabergoline protocol warranted.', enhanced: 'Prolactin at this level completely blunts anabolic response regardless of peptide protocol. Cabergoline 0.25–0.5mg twice weekly is the immediate corrective — nothing else will work until this is resolved.', holistic: 'Severe dopaminergic disruption confirmed. Motivation, libido, and cognitive drive will be at floor levels. A full dopamine receptor reset is required before resuming any protocol.' },
  },
  ast: {
    low: { clinical: 'AST below range — not clinically significant.', enhanced: 'Very low AST is not a concern for protocol use.', holistic: 'No hepatic stress signal detected at this level.' },
    optimal: { clinical: 'AST within normal range. Hepatic function confirmed healthy.', enhanced: 'Liver enzymes clean. Full metabolic capacity confirmed. Compound metabolism will proceed at expected rates.', holistic: 'Clean AST confirms the body\'s primary processing hub is operating at full capacity. All downstream systems benefit.' },
    high: { clinical: 'AST mildly elevated. Common causes include intense exercise, alcohol, or hepatotoxic exposure. Retest in 2 weeks fasted.', enhanced: 'Mild hepatic stress detected. Add TUDCA 250mg daily as hepatoprotective co-administration. This is not a protocol stop but requires active monitoring.', holistic: 'The liver is under low-grade stress. Prioritise alcohol elimination and add bitter foods (artichoke, dandelion) to support hepatic clearance.' },
    critical: { clinical: 'Significant hepatocellular stress. All hepatotoxic compounds must be ceased immediately. Full liver panel including GGT and bilirubin required.', enhanced: 'Liver stress at this level will impair compound metabolism and create toxic accumulation risk. TUDCA 1000mg + NAC 1200mg + milk thistle daily as immediate hepatoprotection.', holistic: 'Severe liver stress creates a systemic inflammatory cascade that nullifies every positive intervention downstream. Restoration, not optimisation, is the only logical priority.' },
  },
  alt: {
    low: { clinical: 'ALT below range — not clinically significant.', enhanced: 'Very low ALT is not a concern for protocol use.', holistic: 'No hepatic stress signal at this level.' },
    optimal: { clinical: 'ALT within normal range. Liver-specific function confirmed healthy.', enhanced: 'Hepatic clearance confirmed optimal. Compound processing will proceed at expected rates with no accumulation risk.', holistic: 'Optimal ALT confirms the body\'s central biochemical processing centre is fully functional.' },
    high: { clinical: 'ALT mildly elevated. Monitor trend and eliminate hepatotoxic inputs. Retest in 4 weeks recommended.', enhanced: 'Mild hepatic stress. Add TUDCA 250mg daily throughout any active protocol. Not a stop signal — requires monitoring.', holistic: 'Shift toward a Mediterranean-style fat profile — prioritise olive oil, avocado, and fatty fish to reduce hepatic inflammatory load.' },
    critical: { clinical: 'ALT represents severe hepatic stress — more liver-specific than AST elevation. Urgent hepatology review required. Cease all compounds immediately.', enhanced: 'ALT at this level is a hard protocol stop. No compound stack justifies this level of hepatic compromise. Retest in 4 weeks minimum before reconsidering.', holistic: 'Severe liver stress creates a systemic inflammatory cascade that nullifies every positive intervention. Biochemical triage — restoration only.' },
  },
  apob: {
    low: { clinical: 'ApoB below range — not typically a clinical concern. Confirm no malabsorption issue.', enhanced: 'Very low ApoB is not a performance concern.', holistic: 'Low ApoB reflects a clean vascular environment.' },
    optimal: { clinical: 'ApoB within optimal range. Cardiovascular risk profile is favourable.', enhanced: 'Clean ApoB confirms healthy lipid particle burden. Vascular health is not a limiting factor in your protocol.', holistic: 'Optimal ApoB reflects a well-managed inflammatory load. The vascular system is functioning as an efficient delivery network.' },
    high: { clinical: 'ApoB above optimal. Cardiovascular risk is modestly elevated. Dietary modification and retesting in 3 months recommended.', enhanced: 'ApoB above optimal will limit vascular adaptation. Berberine 500mg 3x daily is a natural ApoB-lowering agent alongside protocol.', holistic: 'ApoB reflects cumulative dietary impact on vascular health. Shift toward Mediterranean fats — olive oil, avocado, fatty fish.' },
    critical: { clinical: 'Significantly elevated ApoB — the most predictive cardiovascular risk marker available. LDL-lowering intervention is required. This supersedes all other protocol considerations.', enhanced: 'High ApoB creates a compromised cardiovascular environment limiting maximum training intensity and recovery capacity. Rosuvastatin or aggressive dietary lipid modification is the non-negotiable first step.', holistic: 'Elevated ApoB signals chronic systemic inflammation and oxidative stress. Omega-3 at 4g daily, polyphenol-rich diet, and elimination of seed oils are foundational interventions.' },
  },
  clarity: {
    low: { clinical: 'Severely impaired mental clarity. Comprehensive neurological assessment warranted. Rule out thyroid dysfunction, cortisol dysregulation, and sleep apnoea.', enhanced: 'Cognitive impairment at this level will reduce protocol compliance, decision quality, and training output simultaneously. Neurological restoration is the priority.', holistic: 'Deep cognitive impairment indicates neuroinflammation, mitochondrial dysfunction, or neurotransmitter collapse. Selank + NAD+ + cold exposure protocol addresses all three simultaneously.' },
    optimal: { clinical: 'Mental clarity within healthy range. Cognitive function is not a current limiting factor.', enhanced: 'Cognitive sharpness confirmed. The neurological environment is supporting full protocol performance.', holistic: 'Mental clarity reflects optimal neurotransmitter balance and mitochondrial energy supply to the brain. The mind-body connection is operating at full bandwidth.' },
    high: { clinical: 'Not applicable — clarity is capped at 10.', enhanced: 'Peak cognitive state — ideal window for complex protocol decisions.', holistic: 'Exceptional mental clarity. The PlanX Realm is fully accessible from a neurological perspective.' },
    critical: { clinical: 'Not applicable.', enhanced: 'Not applicable.', holistic: 'Not applicable.' },
  },
  vitality: {
    low: { clinical: 'Low vitality suggests subclinical fatigue. Evaluate thyroid, testosterone, cortisol, and ferritin as priority markers.', enhanced: 'Vitality represents a significant performance gap. MOTS-C + NAD+ + Ipamorelin/CJC-1295 is the definitive energy restoration stack.', holistic: 'Low vitality is the body\'s master signal that something is fundamentally misaligned. Audit sleep, sunlight exposure, cold/heat hormesis, and social connection before adding compounds.' },
    optimal: { clinical: 'Vitality indicates healthy systemic energy production and hormonal balance.', enhanced: 'High vitality confirms the protocol is producing systemic energy dividends. Mitochondrial function and hormonal environment are aligned.', holistic: 'Vitality reflects the integration of physical, neurological, and hormonal systems. This is the whole-body signal that everything is working in harmony.' },
    high: { clinical: 'Not applicable.', enhanced: 'Peak vitality. Optimal window for intensive protocol phases.', holistic: 'Exceptional vitality. All systems are aligned — the PlanX Realm is fully activated.' },
    critical: { clinical: 'Not applicable.', enhanced: 'Not applicable.', holistic: 'Not applicable.' },
  },
}

// ─── Cross-marker combinatorial alerts ───────────────────────────────────────

interface CombinedAlert {
  level: 'amber' | 'red'
  message: { clinical: string; enhanced: string; holistic: string }
}

function getCombinedAlerts(p: Record<string, number>): CombinedAlert[] {
  const alerts: CombinedAlert[] = []

  // High glucose + High IGF-1 = Insulin resistance + GH saturation
  if (!isNaN(p.glucose) && !isNaN(p.igf1) && p.glucose > 5.6 && p.igf1 > 36) {
    alerts.push({
      level: 'red',
      message: {
        clinical: 'COMBINED RISK — High IGF-1 + Elevated Glucose: This combination confirms significant insulin resistance compounded by GH-axis oversaturation. The two conditions amplify each other — IGF-1 elevation independently worsens glucose tolerance. Both require simultaneous intervention. GH protocol reduction and metabolic restoration must occur in parallel.',
        enhanced: 'COMBINED RISK — IGF-1 Saturation + Glucose Dysregulation: The anabolic environment is actively being undermined by metabolic dysfunction. GH pulse efficiency is compromised when insulin signalling is disrupted. Reduce GH protocol intensity by 50% and implement aggressive glucose disposal (fasted cardio, MOTS-C, Retatrutide) before restoring to full protocol.',
        holistic: 'COMBINED RISK — Neurometabolic Overload: Simultaneous IGF-1 excess and hyperglycaemia creates a neuroinflammatory cascade. Expect brain fog, mood instability, and disrupted sleep architecture. A 2-week full reset — no compounds, Mediterranean diet, daily cold exposure, and restored sleep — is the only path to genuine recalibration.',
      }
    })
  }

  // High prolactin + Low vitality = Dopaminergic collapse
  if (!isNaN(p.prolactin) && !isNaN(p.vitality) && p.prolactin > 350 && p.vitality < 5) {
    alerts.push({
      level: 'red',
      message: {
        clinical: 'COMBINED SIGNAL — Elevated Prolactin + Low Vitality: This pattern is consistent with dopaminergic suppression leading to systemic fatigue. The hormonal and experiential data are aligned. Prolactin-driven testosterone suppression is the most likely driver of low vitality in this context.',
        enhanced: 'COMBINED SIGNAL — Hormonal Suppression Confirmed: Elevated prolactin is actively suppressing androgenic tone, and the vitality score confirms this is producing measurable experiential impact. No performance protocol will produce results until prolactin is normalised. Cabergoline is the immediate priority.',
        holistic: 'COMBINED SIGNAL — Dopamine Deficit State: The combination of elevated prolactin and low vitality represents a classic dopamine deficit presentation. The reward system is depleted. Implement a structured dopamine restoration protocol before any stimulating compound is considered.',
      }
    })
  }

  // Elevated AST + ALT = hepatic stress pattern
  if (!isNaN(p.ast) && !isNaN(p.alt) && p.ast > 40 && p.alt > 56) {
    alerts.push({
      level: 'red',
      message: {
        clinical: 'COMBINED LIVER SIGNAL — Both AST and ALT are elevated simultaneously. This dual elevation pattern is more clinically significant than either in isolation and indicates genuine hepatocellular stress rather than skeletal muscle origin. Full liver function panel urgently required.',
        enhanced: 'COMBINED LIVER SIGNAL — Dual enzyme elevation means compound metabolism is compromised and unpredictable. Half-lives will be extended, creating accumulation risk across all active compounds. Immediate protocol cessation and hepatoprotective loading: TUDCA 1000mg + NAC 1200mg daily.',
        holistic: 'COMBINED LIVER SIGNAL — The liver is the body\'s primary biochemical orchestrator. Dual enzyme elevation means the entire detoxification and hormonal processing system is under stress. No supplement or compound should be added to this environment — only subtracted.',
      }
    })
  }

  // Low clarity + Low vitality = systemic dysfunction
  if (!isNaN(p.clarity) && !isNaN(p.vitality) && p.clarity < 5 && p.vitality < 5) {
    alerts.push({
      level: 'amber',
      message: {
        clinical: 'COMBINED SUBJECTIVE SIGNAL — Simultaneously low Mental Clarity and Vitality scores indicate systemic dysfunction rather than isolated fatigue. Investigate thyroid function, cortisol rhythm, ferritin, and vitamin D as priority markers.',
        enhanced: 'COMBINED SUBJECTIVE SIGNAL — Both cognitive and physical performance are simultaneously compromised. Protocol optimisation is irrelevant in this state — the foundation is absent. Address the root cause before adding any compounds.',
        holistic: 'COMBINED SUBJECTIVE SIGNAL — Mind and body are simultaneously depleted. This is a signal of fundamental misalignment — not something compounds can fix. Restore the foundations: sleep, sunlight, whole food, movement, connection.',
      }
    })
  }

  return alerts
}

// ─── Tier determination ───────────────────────────────────────────────────────

function getTier(marker: Marker, value: number): Tier {
  if (isNaN(value)) return 'optimal'
  if (value < marker.low) return 'low'
  if (value >= marker.optimal[0] && value <= marker.optimal[1]) return 'optimal'
  if (value >= marker.critical) return 'critical'
  return 'high'
}

// ─── Status colour + label ────────────────────────────────────────────────────

const tierColor: Record<Tier, string> = {
  low:      '#1565A7',
  optimal:  '#1B9E8E',
  high:     '#C8A84B',
  critical: '#E05252',
}

const tierLabel: Record<Tier, string> = {
  low:      'BELOW BASELINE',
  optimal:  'OPTIMISED',
  high:     'OVER-THRESHOLD',
  critical: 'CRITICAL',
}

// ─── Full analysis generator ──────────────────────────────────────────────────

function generateAnalysis(values: Record<string, string>) {
  const parsed: Record<string, number> = {}
  MARKERS.forEach(m => { parsed[m.key] = parseFloat(values[m.key]) })

  const combinedAlerts = getCombinedAlerts(parsed)

  type Finding = { marker: string; tier: Tier; clinical: string; enhanced: string; holistic: string }
  const findings: Finding[] = []

  MARKERS.forEach(marker => {
    const val = parsed[marker.key]
    if (isNaN(val)) return
    const tier = getTier(marker, val)
    const detail = DETAILED[marker.key]?.[tier]
    if (!detail) return
    findings.push({ marker: marker.label, tier, clinical: detail.clinical, enhanced: detail.enhanced, holistic: detail.holistic })
  })

  // Vault summaries
  const tiers = findings.map(f => f.tier)
  const overallTier: Tier = tiers.includes('critical') ? 'critical' : tiers.includes('high') ? 'high' : tiers.includes('low') ? 'low' : 'optimal'

  return { findings, combinedAlerts, overallTier, vaultSummary: VAULT, parsed }
}

// ─── Component ────────────────────────────────────────────────────────────────

export function BioIdentityOracle({ isExpanded, onToggle, beginnerName }: { isExpanded: boolean; onToggle: () => void; beginnerName?: { title: string; subtitle: string } }) {
  const [showHelp, setShowHelp] = useState(false)
  const [values, setValues] = useState<Record<string, string>>({})
  const [scanning, setScanning] = useState(false)
  const [scanProgress, setScanProgress] = useState(0)
  const [results, setResults] = useState<ReturnType<typeof generateAnalysis> | null>(null)
  const [activePerspective, setActivePerspective] = useState<'clinical' | 'enhanced' | 'holistic'>('clinical')

  const filledCount = MARKERS.filter(m => values[m.key] && values[m.key].trim() !== '').length
  const canAnalyze = filledCount >= 3

  const runScan = () => {
    if (!canAnalyze) return
    haptic('medium')
    setResults(null)
    setScanning(true)
    setScanProgress(0)
    let progress = 0
    const interval = setInterval(() => {
      progress += 1.5
      setScanProgress(progress)
      if (progress >= 100) {
        clearInterval(interval)
        setScanning(false)
        setResults(generateAnalysis(values))
      }
    }, 30)
  }

  const perspectives = [
    { key: 'clinical' as const, label: 'CLINICAL', color: '#1B9E8E' },
    { key: 'enhanced' as const, label: 'ENHANCED', color: '#C8A84B' },
    { key: 'holistic' as const, label: 'HOLISTIC', color: '#8B5CF6' },
  ]

  return (
    <section className="">
      {/* Header */}
      <div className="w-full px-5 py-5 flex items-center justify-between no-select">
        <button onClick={onToggle} className="flex items-center gap-4 flex-1 text-left" style={{ WebkitTapHighlightColor: 'transparent' }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(6,182,212,0.15)', border: '1.5px solid rgba(6,182,212,0.5)', boxShadow: '0 0 12px rgba(6,182,212,0.2)' }}>
            <Dna className="w-5 h-5" style={{ color: '#06B6D4' }} />
          </div>
          <div className="text-left flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[15px] text-[var(--white)] tracking-widest uppercase font-bold">{beginnerName ? beginnerName.title : 'BIO-IDENTITY ORACLE'}</span>
              <button onClick={(e) => { e.stopPropagation(); setShowHelp(h => !h) }} className="no-select shrink-0" style={{ color: showHelp ? '#4ADE80' : 'rgba(74,222,128,0.6)' }}>
                <Info className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-0.5">
              <span className="text-[12px] font-medium" style={{ color: '#06B6D4' }}>{beginnerName ? beginnerName.subtitle : 'UK blood markers · Triple-perspective analysis'}</span>
            </div>
          </div>
        </button>
        <button onClick={onToggle} className="shrink-0 pl-3 no-select">
          {isExpanded
            ? <ChevronUp className="w-5 h-5" style={{ color: '#06B6D4' }} />
            : <ChevronDown className="w-5 h-5" style={{ color: '#06B6D4' }} />
          }
        </button>
      </div>

      {/* Help Panel */}
      {showHelp && (
        <div className="mx-5 mb-3 p-3.5 rounded-xl animate-fade-up" style={{ background: 'rgba(6,182,212,0.07)', border: '1px solid rgba(6,182,212,0.2)' }}>
          <div className="font-mono text-[9px] tracking-widest uppercase mb-2 font-bold" style={{ color: '#06B6D4' }}>HOW TO USE</div>
          <ol className="space-y-1.5 text-[12px] text-[var(--silver)] leading-relaxed list-none">
            <li><span className="font-bold mr-1.5" style={{ color: '#06B6D4' }}>1.</span>Enter your NHS/UK lab results — all units are UK standard (mmol/L, nmol/L, mU/L).</li>
            <li><span className="font-bold mr-1.5" style={{ color: '#06B6D4' }}>2.</span>Enter at least 3 markers to unlock the Neural Scan.</li>
            <li><span className="font-bold mr-1.5" style={{ color: '#06B6D4' }}>3.</span>Each input border colour-codes live: Teal = Optimised · Amber = Over-threshold · Red = Critical.</li>
            <li><span className="font-bold mr-1.5" style={{ color: '#06B6D4' }}>4.</span>Tap Analyse — a 2-second Neural Scan runs then Triple-Perspective results appear.</li>
            <li><span className="font-bold mr-1.5" style={{ color: '#06B6D4' }}>5.</span>Combined alerts fire automatically if multiple markers interact — these are the most important findings.</li>
          </ol>
        </div>
      )}

      {isExpanded && (
        <div className="px-4 pb-6 space-y-4">

          {/* Input Groups */}
          {CATEGORIES.map(cat => (
            <div key={cat.key} className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-3">
              <div className="font-mono text-[9px] tracking-widest uppercase pb-2 border-b border-[var(--border)] font-bold" style={{ color: cat.color }}>
                {cat.label}
              </div>
              {MARKERS.filter(m => m.category === cat.key).map(marker => {
                const val = parseFloat(values[marker.key] || '')
                const tier = !isNaN(val) ? getTier(marker, val) : null
                const borderCol = tier ? tierColor[tier] : 'var(--border)'
                return (
                  <div key={marker.key}>
                    <label className="text-[11px] block mb-1" style={{ color: cat.color }}>{marker.label}</label>
                    <div className="relative">
                      <input
                        type="number"
                        inputMode="decimal"
                        value={values[marker.key] || ''}
                        onChange={e => { setValues(v => ({ ...v, [marker.key]: e.target.value })); setResults(null) }}
                        placeholder={marker.placeholder}
                        max={marker.isSubjective ? 10 : undefined}
                        min={marker.isSubjective ? 1 : undefined}
                        className="w-full bg-[var(--bg3)] rounded-lg px-3 py-2.5 text-[var(--white)] text-[14px] pr-16 focus:outline-none border"
                        style={{ borderColor: borderCol, transition: 'border-color 0.2s' }}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--silver)] text-[11px] font-medium">
                        {marker.unit}
                      </span>
                      {tier && (
                        <div className="absolute -right-1 -top-1 w-2 h-2 rounded-full" style={{ background: tierColor[tier], boxShadow: `0 0 5px ${tierColor[tier]}` }} />
                      )}
                    </div>
                    {tier && tier !== 'optimal' && (
                      <div className="mt-1 font-mono text-[9px] tracking-widest" style={{ color: tierColor[tier] }}>
                        {tierLabel[tier]} — {VAULT[activePerspective][tier]}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          ))}

          {/* Analyse Button */}
          <button
            onClick={runScan}
            disabled={!canAnalyze || scanning}
            className="w-full py-4 rounded-xl font-mono text-[13px] tracking-widest uppercase font-bold transition-all no-select relative overflow-hidden"
            style={{
              background: canAnalyze && !scanning ? 'linear-gradient(135deg, rgba(6,182,212,0.2), rgba(6,182,212,0.05))' : 'var(--bg3)',
              border: canAnalyze && !scanning ? '1.5px solid rgba(6,182,212,0.5)' : '1px solid var(--border)',
              color: canAnalyze && !scanning ? '#06B6D4' : 'var(--muted)',
              boxShadow: canAnalyze && !scanning ? '0 0 20px rgba(6,182,212,0.15)' : 'none',
            }}
          >
            {scanning ? 'NEURAL SCAN IN PROGRESS...' : canAnalyze ? 'ANALYSE BIO-IDENTITY' : `ENTER ${3 - filledCount} MORE MARKER${3 - filledCount > 1 ? 'S' : ''} TO UNLOCK`}
            {scanning && (
              <div className="absolute top-0 h-full w-1 pointer-events-none" style={{ left: `${scanProgress}%`, background: 'linear-gradient(180deg, transparent, #06B6D4, transparent)', boxShadow: '0 0 16px #06B6D4', transition: 'left 30ms linear' }} />
            )}
          </button>

          {/* Scan progress */}
          {scanning && (
            <div className="space-y-1.5">
              <div className="h-0.5 bg-[var(--bg3)] rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${scanProgress}%`, background: 'linear-gradient(90deg, #06B6D4, #4ADE80)', boxShadow: '0 0 8px #06B6D4', transition: 'width 30ms linear' }} />
              </div>
              <div className="font-mono text-[9px] text-[var(--muted)] tracking-widest">
                {scanProgress < 25 ? 'PARSING UK METABOLIC MARKERS...' : scanProgress < 50 ? 'CROSS-REFERENCING GROWTH AXIS...' : scanProgress < 75 ? 'RUNNING COMBINATORIAL LOGIC...' : 'CALIBRATING TRIPLE-PERSPECTIVE ENGINE...'}
              </div>
            </div>
          )}

          {/* Results */}
          {results && !scanning && (
            <div className="space-y-4 animate-fade-up">

              {/* Combined alerts — most important, shown first */}
              {results.combinedAlerts.length > 0 && (
                <div className="space-y-2">
                  <div className="font-mono text-[9px] text-[#E05252] tracking-widest uppercase font-bold px-1">
                    ⚡ COMBINED MARKER ALERTS — {results.combinedAlerts.length} INTERACTION{results.combinedAlerts.length > 1 ? 'S' : ''} DETECTED
                  </div>
                  {results.combinedAlerts.map((alert, i) => (
                    <div key={i} className="rounded-xl p-3.5 border" style={{ background: alert.level === 'red' ? 'rgba(224,82,82,0.08)' : 'rgba(200,168,75,0.08)', borderColor: alert.level === 'red' ? 'rgba(224,82,82,0.35)' : 'rgba(200,168,75,0.35)', borderLeft: `3px solid ${alert.level === 'red' ? '#E05252' : '#C8A84B'}` }}>
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" style={{ color: alert.level === 'red' ? '#E05252' : '#C8A84B' }} />
                        <span className="font-mono text-[9px] font-bold tracking-widest uppercase" style={{ color: alert.level === 'red' ? '#E05252' : '#C8A84B' }}>
                          {alert.level === 'red' ? 'CRITICAL INTERACTION' : 'COMBINED SIGNAL'}
                        </span>
                      </div>
                      <p className="text-[12px] text-[var(--silver)] leading-relaxed">
                        {alert.message[activePerspective]}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Vault summary */}
              <div className="rounded-xl p-3.5 border" style={{ background: `rgba(${hexToRgbStr(tierColor[results.overallTier])},0.07)`, borderColor: `rgba(${hexToRgbStr(tierColor[results.overallTier])},0.3)` }}>
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: tierColor[results.overallTier], boxShadow: `0 0 6px ${tierColor[results.overallTier]}` }} />
                  <span className="font-mono text-[9px] tracking-widest uppercase font-bold" style={{ color: tierColor[results.overallTier] }}>
                    OVERALL STATUS — {tierLabel[results.overallTier]}
                  </span>
                </div>
                <p className="text-[12px] text-[var(--white)] leading-relaxed">
                  {VAULT[activePerspective][results.overallTier]}
                </p>
              </div>

              {/* Perspective tabs */}
              <div className="flex gap-2">
                {perspectives.map(p => (
                  <button key={p.key} onClick={() => setActivePerspective(p.key)}
                    className="flex-1 py-2 rounded-lg border text-[10px] font-mono font-bold tracking-wider transition-all no-select"
                    style={activePerspective === p.key
                      ? { background: `rgba(${hexToRgbStr(p.color)},0.15)`, borderColor: p.color, color: p.color }
                      : { background: 'var(--bg3)', borderColor: 'var(--border)', color: 'var(--muted)' }
                    }
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Per-marker findings */}
              <div className="space-y-2">
                {results.findings.map((finding, i) => (
                  <div key={i} className="rounded-xl p-3.5 border" style={{ background: `rgba(${hexToRgbStr(tierColor[finding.tier])},0.06)`, borderColor: `rgba(${hexToRgbStr(tierColor[finding.tier])},0.25)`, borderLeft: `3px solid ${tierColor[finding.tier]}` }}>
                    <div className="flex items-center gap-2 mb-1.5">
                      <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: tierColor[finding.tier], boxShadow: `0 0 4px ${tierColor[finding.tier]}` }} />
                      <span className="font-mono text-[9px] font-bold tracking-widest uppercase" style={{ color: tierColor[finding.tier] }}>
                        {finding.marker} — {tierLabel[finding.tier]}
                      </span>
                    </div>
                    <p className="text-[12px] text-[var(--silver)] leading-relaxed">
                      {finding[activePerspective]}
                    </p>
                  </div>
                ))}
              </div>

              {/* Reset */}
              <button onClick={() => { setValues({}); setResults(null) }}
                className="w-full py-2.5 bg-[var(--surface)] border border-[var(--border)] rounded-lg text-[12px] text-[var(--white)] font-medium no-select">
                Reset Oracle
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

function hexToRgbStr(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `${r},${g},${b}`
}
