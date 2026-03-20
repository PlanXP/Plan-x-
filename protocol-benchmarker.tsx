'use client'

import { useState, useMemo, useEffect } from 'react'
import { ChevronDown, ChevronUp, ShieldCheck, AlertTriangle, Info } from 'lucide-react'
import { haptic } from '@/lib/feedback'

// ─── Types ───────────────────────────────────────────────────────────────────

type Sex = 'male' | 'female' | 'unspecified'
type Condition =
  | 'insulin_resistance'
  | 'cardiac'
  | 'inflammation'
  | 'cancer_history'
  | 'hypertension'
  | 'autoimmune'
  | 'liver_disease'
  | 'kidney_disease'
  | 'hormone_sensitive'
  | 'melanoma_history'

interface TierAssessments {
  conservative: string
  standard: string
  aggressive: string
  ceiling: string
}

interface CompoundProfile {
  name: string
  color: string
  unit: string
  conservative: [number, number]
  standard: [number, number]
  aggressive: [number, number]
  maxSafe: number
  tierAssessments: TierAssessments
  riskFlags: Partial<Record<Condition, { level: 'caution' | 'warning' | 'contraindication'; analysis: string }>>
  sexNotes?: Partial<Record<Sex, string>>
  ageNotes?: { young?: string; senior?: string }
  generalNote: string
}

// ─── Compound risk profiles (PlanX Research) ────────────────────────────────

const COMPOUND_PROFILES: CompoundProfile[] = [
  {
    name: 'BPC-157',
    color: '#0E9C7A',
    unit: 'mcg',
    conservative: [250, 250],
    standard: [250, 500],
    aggressive: [500, 1000],
    maxSafe: 1000,
    tierAssessments: {
      conservative: '250 mcg subcut. once daily. Research entry point — Derek runs this for gut maintenance, systemic inflammation, and as a base layer in any healing stack. Full therapeutic benefit is present at this dose. Ideal for chronic protocols 8–12+ weeks. Reconstitution: 5mg vial + 2ml BAC water = 2,500 mcg/ml. Draw 0.1ml per 250 mcg dose.',
      standard: '250–500 mcg subcut. once or twice daily. The most widely used research range. At 500 mcg once daily you get greater systemic saturation. For acute injuries Derek recommends 2x daily (morning and night) at 250–500 mcg — this significantly accelerates the healing timeline versus once daily. For gut protocols, 250 mcg once daily into the abdomen is the preferred approach as peritoneal absorption is efficient.',
      aggressive: '500–1,000 mcg per injection. Upper tier for acute significant injuries — rotator cuff tears, spinal issues, severe gut pathology. Derek notes diminishing returns above 500 mcg in most contexts, but for the most severe injury scenarios the higher dose is supported. No toxicity ceiling has been identified in animal models at any studied dose. Cost becomes the primary limiting factor at this range rather than safety.',
      ceiling: '1,000 mcg is the practical research ceiling — not because of toxicity (none found) but because the dose-response curve flattens significantly above this point. Running above 1,000 mcg per injection adds no meaningful additional effect. If more benefit is needed, increase frequency (2x daily) rather than individual dose size. This is consistent with Derek\'s position on BPC-157 dosing.',
    },
    generalNote: 'Exceptionally well-tolerated across all research subjects. No known toxicity ceiling in animal models at any studied dose. PlanX research identifies this as the safest compound in the catalogue.',
    riskFlags: {
      cancer_history: {
        level: 'warning',
        analysis: 'BPC-157 upregulates VEGF and drives angiogenesis — the same mechanisms that accelerate healing could theoretically support tumour vascularity. The research is not conclusive but the theoretical risk is real enough that anyone with a cancer history needs serious individual risk assessment before running BPC-157. Not an absolute contraindication but not a compound to run casually with that history.',
      },
      inflammation: {
        level: 'caution',
        analysis: 'Counterintuitively, BPC-157 is deeply anti-inflammatory — active inflammation is an indication, not a contraindication. BPC-157 modulates NF-κB, reduces pro-inflammatory cytokines, and heals the tissue causing the inflammation simultaneously. No dose adjustment required. This is one of the compound\'s primary use cases.',
      },
    },
    sexNotes: {
      female: 'No sex-specific dose adjustment required. BPC-157\'s healing mechanisms are not sex-hormone-dependent. Female researchers run identical protocols to males with equivalent outcomes in all studied parameters.',
      male: 'Standard protocol applies. Particularly valuable for male researchers using performance compounds — counteracts corticosteroid-impaired healing and NSAID-blunted tissue repair that commonly accompanies performance protocols.',
    },
    ageNotes: {
      young: 'Appropriate for young researchers managing acute sports injuries. The healing acceleration is well-documented and the safety profile supports use without modification.',
      senior: 'Senior researchers benefit significantly — healing capacity declines with age and BPC-157\'s growth factor upregulation compensates for this decline. Gut integrity also degrades with age. Longer cycle durations (12+ weeks) are appropriate for chronic age-related issues.',
    },
  },
  {
    name: 'TB-500',
    color: '#0E9C7A',
    unit: 'mcg',
    conservative: [2000, 2000],
    standard: [2000, 2500],
    aggressive: [2500, 5000],
    maxSafe: 5000,
    tierAssessments: {
      conservative: '2,000 mcg (2 mg) subcut. twice weekly = 4 mg/week total. This is below Derek\'s standard loading recommendation but appropriate for maintenance phase or for researchers who have completed a prior loading cycle. For new users with chronic injuries, this dose produces results but takes longer than the full loading protocol. Inject subcut. anywhere — location is irrelevant as TB-500 distributes systemically.',
      standard: '2,000–2,500 mcg subcut. twice weekly = 4–5 mg/week. Derek\'s recommended loading phase protocol. Run for 4–6 weeks then drop to maintenance (2 mg every 2–4 weeks). The twice-weekly split is important — do not consolidate into one weekly injection as the accumulation curve is less favourable. Reconstitution: 10mg + 2ml BAC = 5,000 mcg/ml. Draw 0.5ml = 2,500 mcg.',
      aggressive: '2,500–5,000 mcg per injection. Upper research range for severe, treatment-resistant chronic injuries — conditions that have not responded to standard dosing. At 5 mg twice weekly (10 mg/week) you are at the aggressive ceiling. Cost and diminishing returns are the limiting factors above 5 mg/week. The BPC-157 + TB-500 combination at standard doses outperforms TB-500 alone at aggressive doses.',
      ceiling: '5,000 mcg (5 mg) per injection is the practical ceiling. Beyond this, the actin-sequestering mechanism saturates and additional dose does not produce proportional results. If not seeing benefit at 5 mg twice weekly after 6 weeks, the combination with BPC-157 is the correct next step rather than escalating TB-500 dose further.',
    },
    generalNote: 'Generally well-tolerated. Loading phase is critical — under-dosing during weeks 1–4 produces minimal results. Do not skip the loading phase.',
    riskFlags: {
      cancer_history: {
        level: 'warning',
        analysis: 'TB-500 is a potent driver of cell migration and angiogenesis — the precise mechanisms that can support tumour growth and metastasis. Derek\'s position is clear: anyone with a current or recent cancer history should not run TB-500. This is one of the harder contraindications in the peptide space. The pro-angiogenic mechanism that makes TB-500 extraordinary for tissue repair is the same mechanism that makes it a serious concern in oncological contexts.',
      },
      cardiac: {
        level: 'caution',
        analysis: 'TB-500 has demonstrated cardiac repair properties in research and has been studied in cardiac injury models. The research direction suggests potential benefit for cardiac tissue. However, the angiogenic mechanism warrants medical supervision with any active cardiac condition.',
      },
    },
    sexNotes: {
      female: 'No sex-specific concerns. Healing mechanisms are not sex-hormone-dependent. Standard loading protocol applies equally.',
      male: 'Standard protocol applies. Particularly valuable stacked with BPC-157 for sports-related chronic injuries, joint deterioration from training volume, or post-surgical repair.',
    },
    ageNotes: {
      senior: 'Age-related reduction in endogenous Thymosin Beta-4 levels makes exogenous supplementation increasingly relevant. Fibrosis and reduced tissue elasticity both respond to TB-500. Maintenance phase may need to be more frequent (every 2 weeks rather than monthly) in older subjects.',
    },
  },
  {
    name: 'CJC-1295 No DAC',
    color: '#6C35A0',
    unit: 'mcg',
    conservative: [100, 100],
    standard: [100, 200],
    aggressive: [200, 300],
    maxSafe: 300,
    tierAssessments: {
      conservative: '100 mcg subcut. fasted per injection. Research entry dose — appropriate for first-time GH peptide users, those with insulin resistance concerns, or female researchers who tend to be more GH-sensitive. At 100 mcg combined with Ipamorelin, you get a meaningful GH pulse amplification. Derek recommends starting here to assess individual response before escalating. Always injected in the same syringe as Ipamorelin. Reconstitution: 5mg + 2ml BAC = 2,500 mcg/ml. Draw 0.04ml = 100 mcg.',
      standard: '100–200 mcg subcut. fasted per injection. Derek\'s standard protocol. At 200 mcg you achieve near-maximal GHRH receptor stimulation for most individuals. The CJC-1295 + Ipamorelin combination in the same syringe creates a 3–10x amplified GH pulse vs either alone. Critical timing rule: inject fasted — insulin blunts GH response by 50–75%. Optimal windows: fasted morning, pre-workout, and immediately before bed.',
      aggressive: '200–300 mcg per injection. Research ceiling for dose-response on the GHRH axis. Derek is explicit: above 200 mcg you approach receptor saturation. The 300 mcg upper limit is the studied maximum where some marginal additional benefit is documented. Do not exceed this — it adds water retention without proportional GH benefit. Frequency optimisation achieves more than dose escalation above 200 mcg.',
      ceiling: '300 mcg is the absolute ceiling. Beyond this, GHRH receptor saturation means excess dose is wasted and increases the risk of receptor desensitisation — the exact problem that makes the DAC version inferior. If goals are not achieved at 300 mcg 3x daily, the issue is timing, insulin presence, or stacking — not dose.',
    },
    generalNote: 'Dose-response plateaus around 200–300mcg per injection. More is not better — receptor saturation occurs and excess dose adds no benefit while increasing water retention risk.',
    riskFlags: {
      insulin_resistance: {
        level: 'warning',
        analysis: 'GH elevation reduces insulin sensitivity acutely. In insulin-resistant individuals, GH peptides can worsen fasting glucose and HbA1c. Derek\'s protocol for IR subjects: mandatory fasted injection, conservative dosing (100 mcg), shorter cycles (8–12 weeks with breaks), and monitoring of fasting glucose and HbA1c. The effect is dose-dependent — conservative dosing substantially reduces this risk.',
      },
      cancer_history: {
        level: 'warning',
        analysis: 'GH and IGF-1 elevation is a theoretical concern in hormone-sensitive cancers. This applies to all GHRH analogues. Not an absolute contraindication but requires individual medical risk assessment. Anyone with hormone-sensitive cancer history should have this conversation with an oncologist before running any GH peptide.',
      },
      hormone_sensitive: {
        level: 'warning',
        analysis: 'IGF-1 elevation can interact with hormone-sensitive conditions and acromegaly predisposition. Always baseline test IGF-1 before starting a GH peptide protocol — this is non-negotiable per Derek\'s framework.',
      },
    },
    sexNotes: {
      female: 'Women are more GH-sensitive — the same dose produces a larger relative IGF-1 elevation. Start at 100 mcg and monitor IGF-1 before escalating. Lower doses often achieve equivalent results in female subjects.',
      male: 'Standard protocol: CJC-1295 No DAC + Ipamorelin, same syringe, 2–3x daily. Most males require 100–200 mcg for meaningful IGF-1 elevation.',
    },
    ageNotes: {
      young: 'Researchers under 25 have naturally high endogenous GH production. Conservative dosing (100 mcg) and shorter cycles are appropriate. The risk-to-benefit calculation is less favourable in young subjects with intact GH production.',
      senior: 'GH axis declines significantly with age — GH peptides become increasingly relevant from 40+ onwards. Seniors have the most to gain. Lower doses produce more pronounced effects due to the depleted baseline. Monitor IGF-1 at 8 weeks and titrate based on bloodwork.',
    },
  },
  {
    name: 'Ipamorelin',
    color: '#6C35A0',
    unit: 'mcg',
    conservative: [100, 100],
    standard: [100, 200],
    aggressive: [200, 300],
    maxSafe: 300,
    tierAssessments: {
      conservative: '100 mcg subcut. fasted per injection. Entry dose — sufficient to produce a meaningful GH pulse especially combined with CJC-1295. Derek notes even 100 mcg Ipamorelin alone produces measurable GH elevation. For first-time GH peptide users this is the correct starting point. Reconstitution: 10mg + 2ml BAC = 5,000 mcg/ml. Draw 0.02ml = 100 mcg.',
      standard: '100–200 mcg subcut. fasted, 2–3x daily. Derek\'s standard Ipamorelin protocol. 200 mcg is the dose-response plateau — the point where GH release is maximally stimulated per injection. Combined with CJC-1295 in the same syringe creates a 3–10x amplified GH pulse. Timing: fasted morning, pre-workout (fasted or 2h post-meal), immediately before bed.',
      aggressive: '200–300 mcg per injection. At 200 mcg you are at the saturation point. The 300 mcg upper range is the studied ceiling where marginal additional benefit has been documented but becomes negligible. Unlike older GHRPs, Ipamorelin does not significantly raise cortisol or prolactin even at 300 mcg — the clean side-effect profile is why it replaced older GHRPs in informed protocols.',
      ceiling: '300 mcg per injection is the research ceiling. Exceeding this produces no additional GH release while increasing receptor tolerance risk. Frequency is far more effective than dose — 200 mcg 3x daily dramatically outperforms 600 mcg once daily. To increase GH output at ceiling dose: add frequency, optimise fasting windows, or add a GHRH analogue.',
    },
    generalNote: 'The cleanest GHRP available — zero meaningful cortisol or prolactin elevation at research doses. Default GHRP for virtually all informed protocols.',
    riskFlags: {
      insulin_resistance: {
        level: 'warning',
        analysis: 'Acute GH elevation reduces insulin sensitivity in a dose and time-dependent manner. In insulin-resistant subjects: mandatory fasted injection, conservative dosing (100 mcg), monitor fasting glucose and HbA1c. The pulsatile nature of Ipamorelin\'s GH release makes the insulin sensitivity effect more manageable than with sustained-release approaches.',
      },
      cancer_history: {
        level: 'warning',
        analysis: 'IGF-1 elevation applies the same theoretical concern as all GH peptides. Ipamorelin\'s selective action does not eliminate the IGF-1 consideration for hormone-sensitive cancer history. Individual medical risk assessment required.',
      },
    },
    sexNotes: {
      female: 'Higher GH sensitivity means 100 mcg often achieves equivalent results to 200 mcg in males. Start at 100 mcg, assess IGF-1 at 6–8 weeks, and escalate only if bloodwork indicates suboptimal response.',
      male: 'Standard protocol: Ipamorelin + CJC-1295 No DAC, same syringe, 2–3x daily. 200 mcg is the sweet spot for most male researchers.',
    },
    ageNotes: {
      young: 'High endogenous GH production under age 25 means smaller incremental benefit. Conservative dosing (100 mcg) and shorter cycles are appropriate.',
      senior: 'GH axis decline with age makes Ipamorelin increasingly relevant. The pulsatile mechanism maintains pituitary health better than continuous GH elevation for long-term protocols.',
    },
  },
  {
    name: 'Tesamorelin',
    color: '#E07B20',
    unit: 'mg',
    conservative: [1, 1],
    standard: [1, 2],
    aggressive: [2, 2],
    maxSafe: 2,
    tierAssessments: {
      conservative: '1 mg subcut. once daily before bed, fasted. Half the FDA clinical dose — recommended for metabolically sensitive subjects, those with insulin resistance concerns, or as a slower titration start. At 1 mg meaningful VAT reduction occurs over 12+ weeks, but the effect is more gradual than the clinical dose. IGF-1 elevation is present but less pronounced. Reconstitution: 10mg + 2ml BAC = 5mg/ml. Draw 0.2ml = 1mg.',
      standard: '1–2 mg subcut. once daily. The clinical trial dose range. The FDA-approved Egrifta protocol uses exactly 2 mg daily — the most extensively studied GH peptide dose in human trials. At 2 mg the 15–20% VAT reduction documented in 12–26 week trials is reliably achievable. Abdominal injection site preferred — directly targets the VAT-adjacent depot. Rotate sites to avoid lipodystrophy.',
      aggressive: '2 mg daily is both the standard and aggressive ceiling — Tesamorelin is unique in that the clinical dose IS the aggressive dose. No well-studied dose above 2 mg/day exists for VAT reduction. The 5-days-on/2-days-off cycling approach may help maintain receptor sensitivity for extended protocols beyond 6 months.',
      ceiling: '2 mg daily is the absolute ceiling — maximum FDA-studied dose. Exceeding it has no benefit data while increasing fluid retention and transient insulin sensitivity impairment risk. If 2 mg is insufficient after 16 weeks, add Ipamorelin for GH pulse amplification or stack with Retatrutide for dual-mechanism visceral fat attack.',
    },
    generalNote: 'FDA-approved compound with the most robust human clinical safety data of any GH peptide. 15–20% VAT reduction documented in clinical trials at the standard 2mg dose.',
    riskFlags: {
      insulin_resistance: {
        level: 'warning',
        analysis: 'Tesamorelin\'s VAT reduction improves insulin sensitivity long-term, but acute GH elevation can transiently worsen glucose tolerance. The Egrifta clinical trials required mandatory glucose monitoring. In insulin-resistant subjects: start at 1 mg and monitor HbA1c at 8 weeks before escalating to 2 mg.',
      },
      cancer_history: {
        level: 'warning',
        analysis: 'Full-length GHRH analogue with potent IGF-1 elevation — the hormone-sensitive cancer caveat applies. The FDA Egrifta label includes this as a precautionary contraindication. Individual oncological risk assessment required.',
      },
      cardiac: {
        level: 'caution',
        analysis: 'Tesamorelin shows favourable cardiovascular metabolic effects — improved lipid profiles in clinical trials. No direct cardiac contraindication exists but baseline cardiovascular markers are recommended before starting due to the metabolic shifts involved.',
      },
    },
    sexNotes: {
      female: 'Female researchers are more GH-sensitive — start at 1 mg and assess IGF-1 at 8 weeks before escalating to 2 mg.',
      male: 'Standard protocol applies. Abdominal injection preferred. Bedtime fasted injection is optimal.',
    },
    ageNotes: {
      senior: 'Particularly valuable for older subjects where visceral fat accumulates and metabolic syndrome risk increases. The cognitive benefit data adds additional justification for senior use. Start at 1 mg and titrate based on IGF-1 response.',
    },
  },
  {
    name: 'Retatrutide',
    color: '#E07B20',
    unit: 'mg',
    conservative: [1, 2],
    standard: [2, 8],
    aggressive: [8, 12],
    maxSafe: 12,
    tierAssessments: {
      conservative: '1–2 mg subcut. once weekly. Mandatory escalation starting point — do not start higher regardless of prior GLP-1 experience. The triple receptor mechanism produces a different and more pronounced GI adaptation requirement than semaglutide or tirzepatide. Weeks 1–4 at 1–2 mg is the GI tolerance-building phase. Reconstitution: 10mg + 2ml BAC = 5mg/ml. Draw 0.2ml = 1mg. Same day each week.',
      standard: '2–8 mg once weekly. Primary therapeutic range where the significant fat loss data is generated. Meaningful weight loss accelerates noticeably at 4 mg and above. Escalation pace is critical: minimum 4 weeks at each dose tier before increasing. Rushing escalation is the primary cause of intolerance. High protein (1.8–2g/kg BW) and resistance training are non-negotiable to preserve lean mass at this dose range.',
      aggressive: '8–12 mg once weekly. The range where the ~24% bodyweight reduction trial data was generated. At 12 mg you are at the maximum Phase 2 researched dose. This range produces the most significant appetite suppression but also the highest GI side effect burden. Derek\'s position: most researchers achieve their goals before reaching 12 mg — reserve this tier for those with significant adiposity and established tolerance at lower doses.',
      ceiling: '12 mg weekly is the maximum Phase 2 researched dose — no human safety data exists above this. The dose-response curve flattens above 8–10 mg while side effects escalate. At the ceiling, daily resistance training and 2g/kg protein are essential, not optional. Do not exceed 12 mg.',
    },
    generalNote: 'Dose escalation is non-negotiable — skipping the ramp-up produces severe GI side effects. Most critical protocol compliance point for this compound class.',
    riskFlags: {
      cardiac: {
        level: 'caution',
        analysis: 'GLP-1 agonists improve cardiovascular risk markers overall, but the glucagon receptor component increases resting heart rate ~5–10 BPM. In subjects with pre-existing cardiac arrhythmia or tachycardia, monitor heart rate during each dose escalation step.',
      },
      insulin_resistance: {
        level: 'caution',
        analysis: 'Retatrutide is effectively a treatment for insulin resistance — GLP-1 and GIP receptor agonism improves insulin secretion and sensitivity. This is an indication, not a contraindication. Primary concern: hypoglycaemia if combining with other glucose-lowering agents. Monitor glucose closely and reduce other medications as glycaemic markers improve.',
      },
      kidney_disease: {
        level: 'warning',
        analysis: 'Rapid weight loss can alter renal clearance and electrolyte balance. Individuals with existing kidney disease need monitoring of eGFR and electrolytes during dose escalation. Dehydration risk from GI side effects is also a renal concern — aggressive hydration during escalation is important.',
      },
    },
    sexNotes: {
      female: 'Women report higher rates of nausea with GLP-1 agonists — ondansetron 4mg PRN is more commonly needed during escalation. Fat loss efficacy appears equivalent across sexes in trial data.',
      male: 'Standard escalation applies. Lean mass preservation with resistance training is critical given the muscle-sparing value of typically higher baseline muscle mass in males.',
    },
    ageNotes: {
      young: 'Aggressive GLP-1 agonist use in young, lean researchers creates a real lean mass preservation challenge. High protein (2g/kg BW) and resistance training are non-negotiable. Young lean researchers should not use Retatrutide as a primary compound.',
      senior: 'Elderly subjects benefit strongly from metabolic improvements but may experience more pronounced GI side effects. Slower escalation (8 weeks at each tier) and closer monitoring is appropriate.',
    },
  },
  {
    name: 'PT-141',
    color: '#C4283A',
    unit: 'mg',
    conservative: [0.5, 0.5],
    standard: [0.5, 1.5],
    aggressive: [1.5, 2],
    maxSafe: 2,
    tierAssessments: {
      conservative: '0.5 mg subcut. 45–90 minutes before activity. Mandatory first-use tolerance assessment dose. Nausea, flushing, and transient BP elevation need to be established at 0.5 mg before escalating. Derek notes some individuals respond fully at 0.5 mg — particularly women and melanocortin-sensitive subjects. Always pre-treat with ondansetron (Zofran) 4 mg OR diphenhydramine (Benadryl) 25 mg 30–60 min before injection. Reconstitution: 10mg + 2ml BAC = 5mg/ml. Draw 0.1ml = 0.5mg.',
      standard: '1–1.5 mg subcut. Primary therapeutic range. The FDA-approved Vyleesi dose for HSDD is 1.75 mg — the research-validated sweet spot sits at 1–1.5 mg where the central arousal mechanism activates without the full side effect burden that comes at 2 mg. Effects onset 45–90 minutes post-injection, last 6–12 hours. The 72-hour minimum between doses is essential to maintain receptor sensitivity.',
      aggressive: '1.5–2 mg. At 2 mg you are at the maximum studied dose. Side effects (nausea, flushing, hypertension) increase meaningfully above 1.5 mg while the central arousal benefit plateaus. Derek\'s position: 2 mg is reserved for non-responders at 1.5 mg. Nausea prophylaxis is essentially mandatory at 2 mg.',
      ceiling: '2 mg is the absolute ceiling — FDA Vyleesi label and all research data cap here. Beyond this, side effects escalate sharply while efficacy does not improve. If 2 mg is insufficient, the issue is likely timing (inject 60–90 min before activity), tolerance from over-frequent use, or receptor desensitisation from violating the 72-hour minimum.',
    },
    generalNote: 'On-demand use only. The 72-hour minimum between doses is non-negotiable — daily use causes rapid receptor desensitisation rendering the compound completely ineffective.',
    riskFlags: {
      hypertension: {
        level: 'warning',
        analysis: 'PT-141 causes transient blood pressure increase — typically 4–8 mmHg systolic, lasting 1–2 hours. In hypertensive subjects: start at 0.5 mg only, have BP monitoring available for first uses, avoid combining with vasopressor agents. The FDA Vyleesi label specifically carries a BP warning.',
      },
      cardiac: {
        level: 'warning',
        analysis: 'The transient BP elevation and mild heart rate increase represents a cardiac stress consideration. Anyone with existing cardiac disease should discuss with their physician before use. The FDA Vyleesi label explicitly includes cardiac risk language.',
      },
    },
    sexNotes: {
      female: 'FDA-approved specifically for HSDD in premenopausal women — the clinical evidence base for female use is robust. Nausea is reported more frequently in female subjects — ondansetron pre-treatment is essentially mandatory at standard doses.',
      male: 'Effective in males including ED cases where PDE5 inhibitors have failed — PT-141 targets a completely different mechanism (central neurological desire vs. peripheral blood flow). Stacking PT-141 + Tadalafil addresses both the desire and mechanics simultaneously — Derek\'s recommended combined protocol.',
    },
    ageNotes: {
      senior: 'PT-141\'s central mechanism is particularly valuable for older subjects where sexual dysfunction has a significant neurological/desire component. The BP elevation consideration is more relevant in older subjects — start at 0.5 mg and progress slowly.',
    },
  },
  {
    name: 'Melanotan II',
    color: '#C4283A',
    unit: 'mcg',
    conservative: [250, 250],
    standard: [250, 500],
    aggressive: [500, 1000],
    maxSafe: 1000,
    tierAssessments: {
      conservative: '250 mcg subcut. Day 1 tolerance assessment — mandatory first dose, non-negotiable. Nausea, flushing, facial redness, and spontaneous erections in males are expected first-dose experiences and can be pronounced even at 250 mcg. Always inject before bed to sleep through the acute nausea window. Reconstitution: 10mg + 2ml BAC = 5mg/ml. Draw 0.05ml = 0.25mg (250 mcg).',
      standard: '250–500 mcg subcut. daily during loading, then every 2–3 days maintenance. Primary tanning protocol range. At 500 mcg daily for 1–2 weeks, melanin saturation builds progressively. The UV exposure combined with MT-2 loading amplifies the melanogenic response. Maintenance at 500 mcg every 2–3 days sustains the colour after loading phase.',
      aggressive: '500–1,000 mcg per injection. Upper research range for maximum melanin saturation or for the libido/appetite suppression applications. Nausea at this range is significant — bedtime injection and nausea prophylaxis are essential. For tanning goals, the standard range achieves full melanin saturation in most subjects. The aggressive range is primarily relevant for MC4R appetite suppression.',
      ceiling: '1,000 mcg per injection is the research ceiling. Beyond this, nausea and side effects dominate and the melanocortin system is oversaturated. Once melanin saturation is achieved, maintenance at lower doses is the correct approach — higher doses provide no additional tanning benefit at that point.',
    },
    generalNote: 'Non-selective melanocortin agonism creates more side effects than PT-141 at equivalent doses. Bedtime injection and starting very low is essential. Get a full dermatological skin check before starting.',
    riskFlags: {
      melanoma_history: {
        level: 'contraindication',
        analysis: 'Absolute contraindication. Anyone with a personal or family history of melanoma must not use Melanotan II under any circumstances. MC1R activation drives melanogenesis — stimulating melanocytes in someone with melanoma predisposition is an unacceptable risk. Get a full-body skin check from a dermatologist and document all moles before even considering this compound. If you have any history of abnormal moles or melanoma, this is a hard stop.',
      },
      cancer_history: {
        level: 'warning',
        analysis: 'Beyond melanoma specifically, broad melanocortin receptor agonism raises theoretical concerns in any cancer history context. Requires individual medical risk assessment before proceeding.',
      },
      hypertension: {
        level: 'caution',
        analysis: 'MT-2 can cause transient blood pressure elevation. Start at 250 mcg maximum and monitor BP response on first administration in hypertensive subjects.',
      },
    },
    sexNotes: {
      female: 'Women often report faster melanin saturation at equivalent doses. Start at 250 mcg and assess tanning response before escalating.',
      male: 'Spontaneous erections are common in males, particularly on first doses — this is MC3R/MC4R activation (same mechanism as PT-141). This is expected and subsides as the system adapts.',
    },
    ageNotes: {
      senior: 'Skin check becomes increasingly important with age as atypical moles and solar keratoses accumulate. Formal dermatological assessment with mole mapping is recommended before using any melanocortin agonist.',
    },
  },
  {
    name: 'Selank',
    color: '#7048D8',
    unit: 'mcg',
    conservative: [250, 250],
    standard: [250, 500],
    aggressive: [500, 1000],
    maxSafe: 1000,
    tierAssessments: {
      conservative: '250 mcg subcut. or intranasal 2x daily. Entry dose — appropriate for first-time use, anxiety-sensitive individuals, or those stacking with other neuroactive compounds. At 250 mcg the anxiolytic effect is noticeable within 20–40 minutes — calm without sedation or cognitive blunting. Reconstitution: 5mg + 1ml BAC = 5,000 mcg/ml. Draw 0.05ml = 250 mcg.',
      standard: '250–500 mcg subcut. 2x daily. Primary therapeutic range where both anxiolytic and nootropic effects are fully expressed. Memory consolidation and verbal fluency improvements become more pronounced at 500 mcg. 10–14 day cycles with 7-day breaks maintain receptor sensitivity. Selank has a notably clean tolerance profile compared to conventional anxiolytics.',
      aggressive: '500–1,000 mcg per dose. Research upper range. At higher doses the BDNF upregulation and cognitive enhancement effects become more prominent. No dependency risk, no withdrawal syndrome, no receptor downregulation documented in research. The aggressive range is primarily relevant for researchers targeting maximal nootropic benefit.',
      ceiling: '1,000 mcg per injection is the research ceiling. Frequency optimisation (3x daily at 250–500 mcg) achieves more consistent CNS levels than single large doses. Selank\'s lack of toxicity means the ceiling is defined by research scope rather than safety concerns.',
    },
    generalNote: 'Exceptionally clean safety profile. No dependency, no withdrawal, no receptor downregulation at standard doses. One of the lowest-risk compounds in the nootropic/anxiolytic space.',
    riskFlags: {
      autoimmune: {
        level: 'caution',
        analysis: 'Selank has immunomodulatory properties — upregulates IL-2 and interferon. In active autoimmune conditions where immune activity is already dysregulated, any immunomodulatory compound warrants monitoring of inflammatory markers. The effect is mild at standard doses.',
      },
    },
    sexNotes: {
      female: 'No sex-specific concerns. Equivalent anxiolytic and nootropic efficacy across sexes at standard doses.',
      male: 'Standard protocol applies. Stacked with BPC-157 creates a powerful mood and anxiety management protocol — BPC-157\'s serotonin and dopamine stabilisation complements Selank\'s GABAergic modulation.',
    },
    ageNotes: {
      senior: 'Selank\'s BDNF upregulation and neuroprotective effects become increasingly relevant with age. Addresses both cognitive decline and anxiety simultaneously without the side effects of conventional treatments.',
    },
  },
  {
    name: 'GHK-Cu',
    color: '#0E9C7A',
    unit: 'mcg',
    conservative: [500, 1000],
    standard: [1000, 2000],
    aggressive: [2000, 3000],
    maxSafe: 3000,
    tierAssessments: {
      conservative: '500–1,000 mcg (0.5–1 mg) subcut. daily. Entry dose for general anti-aging and collagen support. Gene regulatory activity (upregulation of tissue repair genes, downregulation of inflammatory genes) is active at this dose. Skin quality improvements typically reported within 4–6 weeks. For hair loss: 0.5–1 mg injected into scalp or topical application 2–3x per week. Reconstitution: 50mg + 5ml BAC = 10,000 mcg/ml. Draw 0.1ml = 1mg.',
      standard: '1,000–2,000 mcg (1–2 mg) subcut. daily. Primary injectable protocol range. At 1–2 mg daily you achieve significant collagen types I, III, IV stimulation alongside the anti-fibrotic effects. The TB-500 + GHK-Cu combination at this dose range is Derek\'s recommended anti-fibrotic stack for scar tissue reduction. Full collagen remodelling effects require 4–8 weeks of consistent daily dosing.',
      aggressive: '2,000–3,000 mcg (2–3 mg) per injection. Upper research range for maximum gene regulatory activity — activating the broadest gene expression changes GHK-Cu is capable of. Appropriate for aggressive anti-fibrotic outcomes, serious skin repair, or rapid hair follicle stimulation. Combining topical 2–3% with injectable protocol amplifies systemic + local effect simultaneously.',
      ceiling: '3,000 mcg (3 mg) daily injectable is the research ceiling. Injectable doses dramatically exceed endogenous plasma levels (which are 200 ng/mL at age 20). The clinical relevance of doses above 3 mg is not documented. Cost and the broad therapeutic activity already achieved at standard doses makes exceeding the ceiling unnecessary.',
    },
    generalNote: 'Naturally occurring plasma peptide with excellent safety profile. Topical use is essentially risk-free. Injectable protocols are less studied but the risk profile is highly favourable.',
    riskFlags: {
      cancer_history: {
        level: 'warning',
        analysis: 'GHK-Cu modulates over 300 genes. Research actually shows downregulation of cancer-associated genes, but the evidence base is not sufficient for a clean bill of health in cancer history subjects. The theoretical concern is lower than angiogenic peptides like BPC-157 and TB-500, but individual medical assessment is warranted.',
      },
      liver_disease: {
        level: 'caution',
        analysis: 'Copper metabolism is hepatic — in subjects with impaired liver function, injectable copper peptide should be used cautiously with monitoring of copper levels and liver enzymes. Topical use has no meaningful systemic copper load and is likely safe even with liver disease.',
      },
    },
    sexNotes: {
      female: 'Female researchers often report the most pronounced cosmetic benefits — skin texture, firmness, and hair quality improvements are consistently reported. The collagen-stimulating mechanism is sex-independent but cosmetic applications are often higher priority.',
      male: 'Scalp injection protocol for hair loss (1mg injected into scalp 2–3x per week) is particularly relevant for male-pattern hair loss. Research shows comparable results to Minoxidil.',
    },
    ageNotes: {
      senior: 'GHK-Cu levels decline dramatically from 200 ng/mL at age 20 to 80 ng/mL by 60 — exogenous supplementation has the most impact in older subjects. Anti-fibrotic and collagen-stimulating effects counteract age-related tissue changes that accelerate after 50. Standard to aggressive dosing is appropriate given the larger baseline deficit.',
    },
  },
  {
    name: 'NAD+',
    color: '#1FA84A',
    unit: 'mg',
    conservative: [50, 50],
    standard: [50, 100],
    aggressive: [100, 500],
    maxSafe: 500,
    tierAssessments: {
      conservative: '50 mg subcut. daily or every other day. Entry subcutaneous protocol. At 50 mg the intracellular NAD+ elevation is meaningful — the \'energy behind the eyes\' subjective effect that characterises NAD+ repletion is often present. For maintenance protocols in younger subjects (under 40), this dose is often sufficient. Reconstitution: 500mg + 5ml BAC = 100mg/ml. Draw 0.5ml = 50mg. Morning or early afternoon ONLY.',
      standard: '50–100 mg subcut. daily. Primary subcutaneous protocol range. At 100 mg daily you achieve significant NAD+ repletion across most tissue compartments. Sirtuin activation, PARP-mediated DNA repair enhancement, and mitochondrial efficiency improvements are all expressed. 4-week loading at daily frequency, then 2–3x weekly maintenance is Derek\'s recommended protocol structure.',
      aggressive: '100–500 mg per administration. The aggressive range transitions from standard subcut. protocols (100 mg) into IV administration territory (500 mg+). The IV protocol (500mg–1g in saline over minimum 2–4 hours) is a clinically supervised intervention — rapid infusion causes significant flushing, nausea, and chest tightness. Subcutaneous doses above 100 mg are less studied but appear tolerable.',
      ceiling: '500 mg subcut. or 1,000 mg IV is the practical ceiling. The IV ceiling requires slow infusion (2–4 hours minimum) to avoid adverse effects. Exceeding the ceiling adds systemic burden without documented additional benefit — intracellular conversion is the limiting factor, not plasma NAD+ levels.',
    },
    generalNote: 'Subcutaneous NAD+ is one of the highest-value longevity interventions. The IV protocol (500mg+) is a different risk category requiring slow infusion and ideally clinical supervision.',
    riskFlags: {
      cancer_history: {
        level: 'warning',
        analysis: 'NAD+ fuels both protective (PARP DNA repair, sirtuin longevity signalling) and potentially problematic (rapidly dividing cell metabolism) pathways. For cancer history with no active disease, the balance of evidence favours NAD+ — its role in DNA repair and immune function is generally protective. For active malignancy, the concern about fuelling tumour metabolism is more pressing. Requires individual oncological assessment.',
      },
      insulin_resistance: {
        level: 'caution',
        analysis: 'NAD+ improves insulin sensitivity via sirtuin activation — this is an indication, not a risk. Monitor metabolic markers as they may improve — glucose-lowering medication doses may need adjustment as insulin sensitivity improves with NAD+ supplementation.',
      },
    },
    sexNotes: {
      female: 'NAD+ decline is consistent across sexes. Female researchers may see particularly pronounced energy and cognitive clarity benefits given the energetic demands of hormonal cycling.',
      male: 'Athletic performance and recovery benefits (mitochondrial efficiency, faster muscle glycogen resynthesis) are particularly relevant for male researchers with high training volumes.',
    },
    ageNotes: {
      young: 'Higher baseline NAD+ levels mean smaller incremental benefit. Conservative to standard dosing appropriate. Shorter loading duration (2 weeks daily) before switching to maintenance given the smaller baseline deficit.',
      senior: 'NAD+ decline is most dramatic in seniors — approximately 50% decline between age 20 and 60. Daily injections for 4+ weeks as a loading protocol before switching to maintenance is appropriate for older subjects. Standard to aggressive dosing is well-supported.',
    },
  },
  {
    name: 'MOTS-C',
    color: '#1A7FCC',
    unit: 'mcg',
    conservative: [5000, 5000],
    standard: [5000, 10000],
    aggressive: [10000, 20000],
    maxSafe: 20000,
    tierAssessments: {
      conservative: '5 mg (5,000 mcg) subcut. daily. Standard research entry dose where all documented effects (AMPK activation, glucose uptake, mitochondrial biogenesis) are present. Pre-workout administration (30–60 min before exercise) synchronises AMPK activation with training demand. Reconstitution: 10mg + 2ml BAC = 5,000 mcg/ml. Draw 1ml = 5mg.',
      standard: '5–10 mg subcut. daily or 3–5x weekly. Primary therapeutic range. At 10 mg daily the AMPK activation is more sustained and metabolic flexibility improvements more pronounced. The subjective endurance improvement — perceived effort reduction during training — is one of the most consistently reported effects at standard doses. Anti-aging effects at skeletal muscle level require consistent dosing over 4+ weeks.',
      aggressive: '10–20 mg per dose. Upper research range where mitochondrial biogenesis effects are maximally activated. At 20 mg, AMPK activation is equivalent to what would require hours of high-intensity exercise to achieve endogenously. MOTS-C + NAD+ at aggressive doses creates the definitive mitochondrial optimisation protocol. Cost is the primary limiting factor at this range.',
      ceiling: '20 mg is the research ceiling. Beyond this, limited data and diminishing returns on AMPK activation mean escalation is not justified. MOTS-C amplifies training-induced adaptations rather than replacing them — ensure the accompanying protocol (resistance training, fasted cardio, adequate protein) is optimised.',
    },
    generalNote: 'Mitochondria-derived peptide with clean safety profile. The limiting factor is cost and availability rather than safety concern.',
    riskFlags: {
      insulin_resistance: {
        level: 'caution',
        analysis: 'MOTS-C drives AMPK activation and glucose uptake into muscle — an indication for insulin resistance, not a risk. Monitor for hypoglycaemia if combining with other insulin-sensitising agents as the combined glucose-lowering effect can be significant.',
      },
      autoimmune: {
        level: 'caution',
        analysis: 'MOTS-C has emerging immune modulation data. Not a contraindication for autoimmune conditions, but monitoring inflammatory markers is appropriate given the immune-touching mechanism. AMPK activation has downstream anti-inflammatory effects.',
      },
    },
    sexNotes: {
      female: 'MOTS-C levels show sex-specific patterns. The endurance and metabolic benefits appear consistent across sexes in available research.',
      male: 'Pre-workout MOTS-C is particularly relevant for male researchers with high training volumes. Glucose uptake enhancement and mitochondrial efficiency improvements directly translate to performance gains.',
    },
    ageNotes: {
      senior: 'MOTS-C declines with age and is inversely correlated with obesity and metabolic disease in older populations. This compound most directly reverses age-related mitochondrial decline in skeletal muscle. Senior researchers are prime candidates with the most pronounced dose-response given the larger baseline deficit.',
    },
  },
  {
    name: 'Thymosin α-1',
    color: '#2A94D8',
    unit: 'mcg',
    conservative: [500, 900],
    standard: [900, 1600],
    aggressive: [1600, 3200],
    maxSafe: 3200,
    tierAssessments: {
      conservative: '500–900 mcg subcut. twice weekly. Entry dose range for general immune optimisation. At 500 mcg 2x weekly, T-cell and NK cell activation is present — appropriate for healthy individuals using Tα1 as a longevity and immune maintenance protocol. Immunological effects are slow-building — minimum 4–6 weeks before full benefit is established. Reconstitution: 5mg + 1ml BAC = 5,000 mcg/ml. Draw 0.1ml = 500 mcg.',
      standard: '900–1,600 mcg subcut. twice weekly. Clinical dose range — 1.6 mg twice weekly is the Zadaxin-approved protocol used in hepatitis B and C trials. At this dose T-cell output stimulation, NK cell activation, and dendritic cell enhancement are fully expressed. Primary therapeutic dose for immune competence restoration, viral infection management, or post-illness recovery. Draw 0.32ml = 1,600 mcg.',
      aggressive: '1,600–3,200 mcg subcut. twice weekly, or 1,600 mcg daily during acute illness. Aggressive range for active immune challenges — acute viral illness, post-surgery immune restoration, or cancer immunotherapy support. For acute illness: daily 1,600 mcg for 7–14 days followed by return to twice-weekly maintenance.',
      ceiling: '3,200 mcg is the research ceiling. Beyond this, available Zadaxin trial data does not support additional immune benefit. Immune system has finite activation capacity — over-stimulating T-cell production above the ceiling adds no benefit. The 4–8 week cycle with breaks is the appropriate long-term protocol structure.',
    },
    generalNote: 'Tα1 is one of the most clinically validated immune peptides — Zadaxin approval in 35+ countries provides a safety database most research peptides lack entirely.',
    riskFlags: {
      autoimmune: {
        level: 'warning',
        analysis: 'Key nuance: Tα1 is an immunomodulator, not a simple immune booster. In autoimmune conditions it can be beneficial (modulates toward appropriate Th1 response) but in active autoimmune flares it should be used cautiously. The Th1-shifting effect that is protective against viruses could worsen autoimmune conditions where Th1 dominance is the problem (e.g., Hashimoto\'s, Type 1 diabetes). The distinction between immunomodulating and immunoboosting is critical here.',
      },
      cancer_history: {
        level: 'caution',
        analysis: 'Tα1 is actually used in cancer immunotherapy protocols — enhanced NK cell and T-cell activity is generally anti-tumour. The cancer history flag is softer than for angiogenic compounds: the immune direction is protective. Medical oversight is still appropriate for any immune modulation in cancer history subjects.',
      },
    },
    sexNotes: {
      female: 'No sex-specific dose adjustment. Autoimmune conditions are more prevalent in females — the autoimmune warning flag above is particularly relevant for female researchers.',
      male: 'Standard protocol applies. Immune optimisation is relevant for male researchers with high training loads, as intense exercise creates transient immune suppression that Tα1 helps compensate for.',
    },
    ageNotes: {
      young: 'In young subjects with intact thymic function, Tα1 provides less incremental immune benefit as the thymus is still producing adequate T-cells. Application is primarily acute illness management or high-intensity training block support.',
      senior: 'Thymic function declines dramatically with age — thymic involution means seniors have the most to gain. T-cell output drops significantly after 60. Standard to aggressive dosing is appropriate in older subjects. One of the most compelling age-specific applications in the catalogue.',
    },
  },
  {
    name: 'KPV',
    color: '#0E9C7A',
    unit: 'mcg',
    conservative: [250, 250],
    standard: [250, 500],
    aggressive: [500, 1000],
    maxSafe: 1000,
    tierAssessments: {
      conservative: '250 mcg once daily, subcut. or oral. Entry dose and standard maintenance protocol for chronic inflammatory conditions. For gut-specific use (IBD, colitis, leaky gut) the oral route at 250 mcg on an empty stomach provides direct mucosal contact at the target site. For systemic anti-inflammatory application, subcut. 250 mcg daily achieves consistent plasma levels. Reconstitution: 5mg + 2ml BAC = 2,500 mcg/ml. Draw 0.1ml = 250 mcg.',
      standard: '250–500 mcg daily. Primary research range. At 500 mcg the NF-κB suppression at the nuclear level is more complete — the direct nuclear translocation mechanism that distinguishes KPV from standard anti-inflammatory compounds is fully expressed. The BPC-157 + KPV combination at standard doses is the Complete Recovery Protocol for IBD and systemic gut inflammation. No tolerance has been reported at continuous standard dosing.',
      aggressive: '500–1,000 mcg per dose. Upper research range for severe, treatment-resistant inflammatory conditions — active IBD flares, severe systemic inflammation, or acute skin inflammatory episodes. KPV has a uniquely clean side-effect profile even at the aggressive dose: no immunosuppression, no steroid side effects, no dependency. Antimicrobial activity also scales with dose.',
      ceiling: '1,000 mcg per dose is the research ceiling. For severe conditions requiring more anti-inflammatory action above the ceiling, the combination of KPV + Thymosin Alpha-1 + BPC-157 addresses the inflammatory cascade from multiple angles more effectively than escalating KPV dose alone.',
    },
    generalNote: 'Among the safest compounds in the catalogue — tripeptide fragment of a naturally occurring hormone with no known toxicity. The oral route for gut conditions adds an additional safety margin.',
    riskFlags: {
      autoimmune: {
        level: 'caution',
        analysis: 'KPV\'s NF-κB inhibition is anti-inflammatory — in autoimmune conditions driven by excessive NF-κB activity (IBD, psoriasis, RA), this is actually therapeutic. The caution applies only if the autoimmune condition requires ongoing immune activation for defence against concurrent infections — dampening NF-κB too aggressively could theoretically blunt appropriate immune responses.',
      },
      liver_disease: {
        level: 'caution',
        analysis: 'KPV is metabolised rapidly with minimal systemic burden. No specific liver disease contraindication. Conservative dosing in impaired hepatic function is recommended as a general principle. For liver disease subjects, the oral route is preferred to reduce systemic compound burden while still providing gut-level benefit.',
      },
    },
    sexNotes: {
      female: 'No sex-specific concerns. KPV is relevant for female researchers with inflammatory conditions — IBD, endometriosis-related inflammation, or skin inflammatory conditions where NF-κB is the driving mechanism.',
      male: 'Standard protocol applies. The KPV + BPC-157 gut healing combination is equally relevant for male researchers with gut pathology from high NSAID use common in performance athletes.',
    },
    ageNotes: {
      senior: 'Chronic low-grade inflammation (inflammaging) is a hallmark of aging — persistent NF-κB activation underlies many age-related diseases. KPV\'s nuclear NF-κB inhibition makes it a particularly relevant anti-aging compound. Continuous low-dose protocols (250 mcg daily) are appropriate for the inflammaging context.',
    },
  },
]


const ALL_CONDITIONS: { key: Condition; label: string }[] = [
  { key: 'insulin_resistance', label: 'Insulin Resistance' },
  { key: 'cardiac', label: 'Cardiac Issues' },
  { key: 'inflammation', label: 'Chronic Inflammation' },
  { key: 'cancer_history', label: 'Cancer History' },
  { key: 'hypertension', label: 'Hypertension' },
  { key: 'autoimmune', label: 'Autoimmune Condition' },
  { key: 'liver_disease', label: 'Liver Disease' },
  { key: 'kidney_disease', label: 'Kidney Disease' },
  { key: 'hormone_sensitive', label: 'Hormone-Sensitive Condition' },
  { key: 'melanoma_history', label: 'Melanoma / Mole History' },
]

function getDoseTier(profile: CompoundProfile, dose: number): 'below' | 'conservative' | 'standard' | 'aggressive' | 'above' {
  if (dose < profile.conservative[0]) return 'below'
  if (dose <= profile.conservative[1]) return 'conservative'
  if (dose <= profile.standard[1]) return 'standard'
  if (dose <= profile.aggressive[1]) return 'aggressive'
  return 'above'
}

function getDosePercent(profile: CompoundProfile, dose: number): number {
  return Math.min(100, (dose / profile.maxSafe) * 100)
}

export function ProtocolBenchmarker({ isExpanded, onToggle, beginnerName }: { isExpanded: boolean; onToggle: () => void; beginnerName?: { title: string; subtitle: string } }) {
  const [showHelp, setShowHelp] = useState(false)
  const [age, setAge] = useState('')
  const [sex, setSex] = useState<Sex>('unspecified')
  const [conditions, setConditions] = useState<Condition[]>([])
  const [selectedCompound, setSelectedCompound] = useState<CompoundProfile>(COMPOUND_PROFILES[0])
  const [dose, setDose] = useState('')
  const [scanning, setScanning] = useState(false)
  const [scanProgress, setScanProgress] = useState(0)
  const [results, setResults] = useState<null | {
    tier: ReturnType<typeof getDoseTier>
    dosePercent: number
    flags: { condition: Condition; label: string; level: 'caution' | 'warning' | 'contraindication'; analysis: string }[]
    sexNote: string | null
    ageNote: string | null
    tierAssessment: string | null
  }>(null)

  const toggleCondition = (c: Condition) => {
    setConditions(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c])
    setResults(null)
  }

  const canAnalyze = dose && parseFloat(dose) > 0

  const runScan = () => {
    if (!canAnalyze) return
    setResults(null)
    setScanning(true)
    setScanProgress(0)
    haptic('medium')

    let progress = 0
    const interval = setInterval(() => {
      progress += 2
      setScanProgress(progress)
      if (progress >= 100) {
        clearInterval(interval)
        setScanning(false)

        const doseNum = parseFloat(dose)
        const tier = getDoseTier(selectedCompound, doseNum)
        const dosePercent = getDosePercent(selectedCompound, doseNum)

        const flags = conditions
          .map(c => {
            const flag = selectedCompound.riskFlags[c]
            if (!flag) return null
            const condLabel = ALL_CONDITIONS.find(x => x.key === c)?.label || c
            return { condition: c, label: condLabel, ...flag }
          })
          .filter(Boolean) as any[]

        const ageNum = parseInt(age)
        let ageNote: string | null = null
        if (selectedCompound.ageNotes) {
          if (!isNaN(ageNum) && ageNum < 25 && selectedCompound.ageNotes.young) ageNote = selectedCompound.ageNotes.young
          if (!isNaN(ageNum) && ageNum > 55 && selectedCompound.ageNotes.senior) ageNote = selectedCompound.ageNotes.senior
        }

        let sexNote: string | null = null
        if (selectedCompound.sexNotes && sex !== 'unspecified') {
          sexNote = selectedCompound.sexNotes[sex] || null
        }

        // Determine tier assessment text
        const ta = selectedCompound.tierAssessments
        let tierAssessment: string | null = null
        if (tier === 'conservative') tierAssessment = ta.conservative
        else if (tier === 'standard') tierAssessment = ta.standard
        else if (tier === 'aggressive') tierAssessment = ta.aggressive
        else if (tier === 'above' || tier === 'below') tierAssessment = ta.ceiling

        setResults({ tier, dosePercent, flags, sexNote, ageNote, tierAssessment })
      }
    }, 30)
  }

  const tierConfig = {
    below: { label: 'SUB-THRESHOLD', color: '#8FA0B0', grad: 'from-[#253040] to-[#253040]', pct: 5 },
    conservative: { label: 'CONSERVATIVE', color: '#2AB5A3', grad: 'from-[var(--teal)] to-[var(--teal-dim)]', pct: 25 },
    standard: { label: 'STANDARD', color: '#1565A7', grad: 'from-[#1565A7] to-[#0E4A8A]', pct: 60 },
    aggressive: { label: 'AGGRESSIVE', color: '#C8A84B', grad: 'from-[var(--gold)] to-[#A07830]', pct: 88 },
    above: { label: 'EXCEEDS RESEARCH CEILING', color: '#E05252', grad: 'from-[var(--danger)] to-[#A03030]', pct: 100 },
  }

  const flagLevelConfig = {
    caution: { color: '#C8A84B', bg: 'rgba(200,168,75,0.08)', border: 'rgba(200,168,75,0.25)', icon: <Info className="w-4 h-4 text-[var(--gold)] shrink-0 mt-0.5" /> },
    warning: { color: '#E08888', bg: 'rgba(224,82,82,0.08)', border: 'rgba(224,82,82,0.25)', icon: <AlertTriangle className="w-4 h-4 text-[#E05252] shrink-0 mt-0.5" /> },
    contraindication: { color: '#FF4444', bg: 'rgba(255,44,44,0.12)', border: 'rgba(255,44,44,0.4)', icon: <AlertTriangle className="w-4 h-4 text-[#FF4444] shrink-0 mt-0.5" /> },
  }

  return (
    <section className="bg-gradient-to-b from-[var(--bg)] to-[var(--bg2)]">
      <div className="w-full px-5 py-5 flex items-center justify-between no-select">
        <button
          onClick={onToggle}
          className="flex items-center gap-4 flex-1 text-left"
          style={{ WebkitTapHighlightColor: 'transparent' }}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              background: 'rgba(139,92,246,0.15)',
              border: '1.5px solid rgba(139,92,246,0.5)',
              boxShadow: '0 0 12px rgba(139,92,246,0.2)',
            }}
          >
            <ShieldCheck className="w-5 h-5" style={{ color: '#8B5CF6' }} />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[15px] text-[var(--white)] tracking-widest uppercase font-bold">{beginnerName ? beginnerName.title : 'PROTOCOL BENCHMARKER'}</span>
              <button onClick={(e) => { e.stopPropagation(); setShowHelp(h => !h) }} className="no-select shrink-0" style={{ color: showHelp ? '#4ADE80' : 'rgba(74,222,128,0.6)' }}>
                <Info className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-0.5">
              <span className="text-[12px] font-medium" style={{ color: '#8B5CF6' }}>{beginnerName ? beginnerName.subtitle : 'Dose tier · Risk flags · Clinical profile analysis'}</span>
            </div>
          </div>
        </button>
        <button onClick={onToggle} className="shrink-0 pl-3 no-select">
          {isExpanded
            ? <ChevronUp className="w-5 h-5" style={{ color: '#8B5CF6' }} />
            : <ChevronDown className="w-5 h-5" style={{ color: '#8B5CF6' }} />
          }
        </button>
      </div>

      {/* Help Panel */}
      {showHelp && (
        <div className="mx-5 mb-3 p-3.5 rounded-xl animate-fade-up" style={{ background: 'rgba(139,92,246,0.07)', border: '1px solid rgba(139,92,246,0.2)' }}>
          <div className="font-mono text-[9px] tracking-widest uppercase mb-2 font-bold" style={{ color: '#8B5CF6' }}>HOW TO USE</div>
          <ol className="space-y-1.5 text-[12px] text-[var(--silver)] leading-relaxed list-none">
            <li><span className="text-[var(--accent)] font-bold mr-1.5">1.</span>Enter your Age and Sex in the Researcher Profile section.</li>
            <li><span className="text-[var(--accent)] font-bold mr-1.5">2.</span>Tap any pre-existing conditions that apply — these turn red when selected.</li>
            <li><span className="text-[var(--accent)] font-bold mr-1.5">3.</span>Select your compound and enter the dose you plan to use.</li>
            <li><span className="text-[var(--accent)] font-bold mr-1.5">4.</span>Use the quick-fill buttons (Conservative / Standard / Aggressive) if unsure of your dose.</li>
            <li><span className="text-[var(--accent)] font-bold mr-1.5">5.</span>Tap Analyze Protocol — a scan animation runs, then your full clinical summary appears.</li>
            <li><span className="text-[var(--accent)] font-bold mr-1.5">6.</span>Review your dose tier on the spectrum bar, any risk flags for your conditions, and PlanX research notes for your profile.</li>
          </ol>
        </div>
      )}

      {isExpanded && (
        <div className="px-4 pb-6 space-y-4">

          {/* Profile section */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-4">
            <div className="font-mono text-[9px] text-[var(--silver)] tracking-widest uppercase border-b border-[var(--border)] pb-2">
              RESEARCHER PROFILE
            </div>

            {/* Age + Sex */}
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-[11px] text-[var(--teal)] block mb-1.5">Age</label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={age}
                  onChange={e => { setAge(e.target.value); setResults(null) }}
                  placeholder="e.g. 34"
                  className="w-full bg-[var(--bg3)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--white)] text-[14px] focus:outline-none focus:border-[var(--teal-dim)]"
                />
              </div>
              <div className="flex-1">
                <label className="text-[11px] text-[var(--teal)] block mb-1.5">Sex</label>
                <div className="flex gap-1.5">
                  {(['male', 'female', 'unspecified'] as Sex[]).map(s => (
                    <button
                      key={s}
                      onClick={() => { setSex(s); setResults(null) }}
                      className="flex-1 py-2.5 rounded-lg border text-[11px] font-medium capitalize transition-all no-select"
                      style={
                        sex === s
                          ? { background: 'rgba(27,158,142,0.15)', borderColor: 'var(--teal-dim)', color: 'var(--teal)' }
                          : { background: 'var(--bg3)', borderColor: 'var(--border)', color: 'var(--muted)' }
                      }
                    >
                      {s === 'unspecified' ? '—' : s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Conditions */}
            <div>
              <label className="text-[11px] text-[var(--teal)] block mb-1.5">Pre-existing Conditions</label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_CONDITIONS.map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => toggleCondition(key)}
                    className="px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-all no-select"
                    style={
                      conditions.includes(key)
                        ? { background: 'rgba(224,82,82,0.12)', borderColor: 'rgba(224,82,82,0.4)', color: '#E08888' }
                        : { background: 'var(--bg3)', borderColor: 'var(--border)', color: 'var(--muted)' }
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Compound + Dose */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-4">
            <div className="font-mono text-[9px] text-[var(--silver)] tracking-widest uppercase border-b border-[var(--border)] pb-2">
              COMPOUND & DOSE
            </div>

            <div>
              <label className="text-[11px] text-[var(--teal)] block mb-1.5">Select Compound</label>
              <div className="flex flex-wrap gap-1.5">
                {COMPOUND_PROFILES.map(p => (
                  <button
                    key={p.name}
                    onClick={() => { setSelectedCompound(p); setDose(''); setResults(null) }}
                    className="px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-all no-select"
                    style={
                      selectedCompound.name === p.name
                        ? { background: `rgba(${hexToRgbStr(p.color)},0.2)`, borderColor: p.color, color: p.color }
                        : { background: 'var(--bg3)', borderColor: 'var(--border)', color: 'var(--muted)' }
                    }
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] text-[var(--teal)] block mb-1.5">
                Enter Dose ({selectedCompound.unit})
              </label>
              <div className="relative">
                <input
                  type="number"
                  inputMode="decimal"
                  value={dose}
                  onChange={e => { setDose(e.target.value); setResults(null) }}
                  placeholder={`e.g. ${selectedCompound.standard[0]}`}
                  className="w-full bg-[var(--bg3)] border border-[var(--border)] rounded-lg px-3 py-2.5 text-[var(--white)] text-[15px] pr-16 focus:outline-none focus:border-[var(--teal-dim)]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] text-[13px]">
                  {selectedCompound.unit}
                </span>
              </div>
              {/* Reference ranges */}
              <div className="mt-2 flex gap-3 flex-wrap">
                {[
                  { label: 'Conservative', val: selectedCompound.conservative[0] },
                  { label: 'Standard', val: selectedCompound.standard[0] },
                  { label: 'Aggressive', val: selectedCompound.aggressive[1] },
                ].map(({ label, val }) => (
                  <button
                    key={label}
                    onClick={() => { setDose(String(val)); setResults(null) }}
                    className="text-[10px] text-[var(--muted)] underline underline-offset-2 no-select"
                  >
                    {label}: {val}{selectedCompound.unit}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Analyze button */}
          <button
            onClick={runScan}
            disabled={!canAnalyze || scanning}
            className="w-full py-3.5 rounded-xl font-mono text-[12px] tracking-widest uppercase font-bold transition-all no-select relative overflow-hidden"
            style={{
              background: canAnalyze && !scanning
                ? 'linear-gradient(135deg, rgba(42,181,163,0.2), rgba(27,158,142,0.1))'
                : 'var(--bg3)',
              border: canAnalyze && !scanning
                ? '1.5px solid rgba(42,181,163,0.5)'
                : '1px solid var(--border)',
              color: canAnalyze && !scanning ? 'var(--accent)' : 'var(--muted)',
              boxShadow: canAnalyze && !scanning ? '0 0 16px rgba(42,181,163,0.1)' : 'none',
            }}
          >
            {scanning ? 'SCANNING...' : 'ANALYZE PROTOCOL'}

            {/* Scan animation line */}
            {scanning && (
              <div
                className="absolute top-0 left-0 h-full pointer-events-none"
                style={{
                  width: '3px',
                  background: 'linear-gradient(180deg, transparent, var(--accent), transparent)',
                  left: `${scanProgress}%`,
                  boxShadow: '0 0 12px var(--accent)',
                  transition: 'left 30ms linear',
                }}
              />
            )}
          </button>

          {/* Scan progress bar */}
          {scanning && (
            <div className="h-0.5 bg-[var(--bg3)] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${scanProgress}%`,
                  background: 'linear-gradient(90deg, var(--teal), var(--accent))',
                  transition: 'width 30ms linear',
                  boxShadow: '0 0 8px var(--teal)',
                }}
              />
            </div>
          )}

          {/* Results */}
          {results && !scanning && (
            <div className="space-y-3 animate-fade-up">

              {/* Clinical Summary Header */}
              <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between">
                  <span className="font-mono text-[9px] text-[var(--silver)] tracking-widest uppercase">
                    CLINICAL SUMMARY — {selectedCompound.name}
                  </span>
                  <span className="font-mono text-[9px]" style={{ color: tierConfig[results.tier].color }}>
                    {tierConfig[results.tier].label}
                  </span>
                </div>

                {/* Dose spectrum bar */}
                <div className="px-4 pt-3 pb-4">
                  <div className="font-mono text-[9px] text-[var(--muted)] tracking-widest uppercase mb-2">
                    DOSE SPECTRUM
                  </div>
                  <div className="relative h-3 rounded-full overflow-hidden" style={{ background: 'var(--bg3)' }}>
                    {/* Gradient fill */}
                    <div
                      className="absolute top-0 left-0 h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${results.dosePercent}%`,
                        background: 'linear-gradient(90deg, #2AB5A3, #1565A7, #C8A84B, #E05252)',
                      }}
                    />
                    {/* Tier markers */}
                    {[
                      { pct: (selectedCompound.conservative[1] / selectedCompound.maxSafe) * 100, label: 'C' },
                      { pct: (selectedCompound.standard[1] / selectedCompound.maxSafe) * 100, label: 'S' },
                      { pct: (selectedCompound.aggressive[1] / selectedCompound.maxSafe) * 100, label: 'A' },
                    ].map(({ pct, label }) => (
                      <div
                        key={label}
                        className="absolute top-0 h-full w-px bg-[var(--bg)]"
                        style={{ left: `${pct}%` }}
                      />
                    ))}
                    {/* Dose pointer */}
                    <div
                      className="absolute top-1/2 -translate-y-1/2 w-2 h-5 rounded-sm -translate-x-1/2 transition-all duration-700"
                      style={{
                        left: `${Math.min(results.dosePercent, 98)}%`,
                        background: 'white',
                        boxShadow: `0 0 6px ${tierConfig[results.tier].color}`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between mt-1.5 px-0.5">
                    {['Conservative', 'Standard', 'Aggressive', 'Ceiling'].map(l => (
                      <span key={l} className="text-[9px] text-[var(--muted)]">{l}</span>
                    ))}
                  </div>
                </div>

                {/* Profile summary */}
                <div className="px-4 pb-4 grid grid-cols-3 gap-2">
                  <div className="bg-[var(--bg3)] rounded-lg p-2.5 text-center">
                    <div className="font-mono text-[8px] text-[var(--muted)] uppercase tracking-widest mb-1">Age</div>
                    <div className="font-mono text-[14px] font-bold text-[var(--white)]">{age || '—'}</div>
                  </div>
                  <div className="bg-[var(--bg3)] rounded-lg p-2.5 text-center">
                    <div className="font-mono text-[8px] text-[var(--muted)] uppercase tracking-widest mb-1">Sex</div>
                    <div className="font-mono text-[13px] font-bold text-[var(--white)] capitalize">{sex === 'unspecified' ? '—' : sex}</div>
                  </div>
                  <div className="bg-[var(--bg3)] rounded-lg p-2.5 text-center">
                    <div className="font-mono text-[8px] text-[var(--muted)] uppercase tracking-widest mb-1">Dose</div>
                    <div className="font-mono text-[13px] font-bold" style={{ color: tierConfig[results.tier].color }}>
                      {dose}{selectedCompound.unit}
                    </div>
                  </div>
                </div>
              </div>

              {/* General note */}
              <div className="bg-[var(--bg3)] border border-[var(--border)] rounded-xl p-3">
                <div className="font-mono text-[9px] text-[var(--teal)] tracking-widest uppercase mb-1.5">
                  PLANX RESEARCH ASSESSMENT — {selectedCompound.name.toUpperCase()}
                </div>
                <p className="text-[12px] text-[var(--silver)] leading-relaxed">{selectedCompound.generalNote}</p>
              </div>

              {/* 4-Spectrum dose tier assessment */}
              {selectedCompound.tierAssessments && (() => {
                const tierKey = results.tier === 'below' ? 'conservative'
                  : results.tier === 'above' ? 'ceiling'
                  : results.tier as 'conservative' | 'standard' | 'aggressive' | 'ceiling'
                const assessment = selectedCompound.tierAssessments[tierKey]
                const tierColors: Record<string, { bg: string; border: string; label: string; dot: string }> = {
                  conservative: { bg: 'rgba(42,181,163,0.07)', border: 'rgba(42,181,163,0.3)', label: '#2AB5A3', dot: '#2AB5A3' },
                  standard:     { bg: 'rgba(21,101,167,0.08)', border: 'rgba(21,101,167,0.35)', label: '#4A90D9', dot: '#4A90D9' },
                  aggressive:   { bg: 'rgba(200,168,75,0.07)', border: 'rgba(200,168,75,0.3)', label: '#C8A84B', dot: '#C8A84B' },
                  ceiling:      { bg: 'rgba(224,82,82,0.08)', border: 'rgba(224,82,82,0.3)', label: '#E08888', dot: '#E05252' },
                }
                const cfg = tierColors[tierKey] || tierColors.conservative
                return (
                  <div className="rounded-xl p-3.5 border" style={{ background: cfg.bg, borderColor: cfg.border }}>
                    <div className="flex items-center gap-2 mb-2.5">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ background: cfg.dot }} />
                      <div className="font-mono text-[9px] font-bold tracking-widest uppercase" style={{ color: cfg.label }}>
                        {tierKey.toUpperCase()} DOSE PROTOCOL — {selectedCompound.name.toUpperCase()}
                      </div>
                    </div>
                    <p className="text-[12px] text-[var(--silver)] leading-relaxed">{assessment}</p>
                  </div>
                )
              })()}

              {/* All 4 tiers — expandable reference */}
              {selectedCompound.tierAssessments && (() => {
                const tiers: { key: 'conservative' | 'standard' | 'aggressive' | 'ceiling'; label: string; color: string; range: string }[] = [
                  { key: 'conservative', label: 'CONSERVATIVE', color: '#2AB5A3', range: `${selectedCompound.conservative[0]}–${selectedCompound.conservative[1]}${selectedCompound.unit}` },
                  { key: 'standard',     label: 'STANDARD',     color: '#4A90D9', range: `${selectedCompound.standard[0]}–${selectedCompound.standard[1]}${selectedCompound.unit}` },
                  { key: 'aggressive',   label: 'AGGRESSIVE',   color: '#C8A84B', range: `${selectedCompound.aggressive[0]}–${selectedCompound.aggressive[1]}${selectedCompound.unit}` },
                  { key: 'ceiling',      label: 'CEILING',      color: '#E08888', range: `${selectedCompound.maxSafe}${selectedCompound.unit} max` },
                ]
                const activeTierKey = results.tier === 'below' ? 'conservative' : results.tier === 'above' ? 'ceiling' : results.tier as any
                return (
                  <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl overflow-hidden">
                    <div className="px-3.5 py-2.5 border-b border-[var(--border)]">
                      <span className="font-mono text-[9px] text-[var(--silver)] tracking-widest uppercase">
                        FULL SPECTRUM REFERENCE — ALL 4 TIERS
                      </span>
                    </div>
                    <div className="divide-y divide-[var(--border)]">
                      {tiers.map(tier => (
                        <div
                          key={tier.key}
                          className="px-3.5 py-3"
                          style={{
                            background: tier.key === activeTierKey ? `rgba(${tier.color.slice(1).match(/../g)!.map(h => parseInt(h,16)).join(',')},0.06)` : 'transparent',
                          }}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ background: tier.key === activeTierKey ? tier.color : 'var(--border)' }}
                              />
                              <span className="font-mono text-[9px] font-bold tracking-widest" style={{ color: tier.key === activeTierKey ? tier.color : 'var(--muted)' }}>
                                {tier.label}
                              </span>
                            </div>
                            <span className="font-mono text-[9px]" style={{ color: tier.key === activeTierKey ? tier.color : 'var(--muted)' }}>
                              {tier.range}
                            </span>
                          </div>
                          <p className="text-[11px] leading-relaxed pl-3.5" style={{ color: tier.key === activeTierKey ? 'var(--silver)' : 'var(--muted)' }}>
                            {selectedCompound.tierAssessments[tier.key]}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })()}

              {/* Tier-specific assessment */}
              {results.tierAssessment && (
                <div
                  className="rounded-xl p-3 border"
                  style={{
                    background: `rgba(${hexToRgbStr(tierConfig[results.tier].color)},0.06)`,
                    borderColor: `rgba(${hexToRgbStr(tierConfig[results.tier].color)},0.25)`,
                  }}
                >
                  <div
                    className="font-mono text-[9px] tracking-widest uppercase mb-1.5 font-bold"
                    style={{ color: tierConfig[results.tier].color }}
                  >
                    {tierConfig[results.tier].label} DOSE ANALYSIS — {selectedCompound.name.toUpperCase()}
                  </div>
                  <p className="text-[12px] text-[var(--silver)] leading-relaxed">
                    {results.tierAssessment}
                  </p>
                </div>
              )}

              {/* Sex note */}
              {results.sexNote && (
                <div className="rounded-xl p-3 border" style={{ background: 'rgba(27,158,142,0.06)', borderColor: 'rgba(27,158,142,0.25)' }}>
                  <div className="font-mono text-[9px] text-[var(--teal)] tracking-widest uppercase mb-1.5">
                    SEX-SPECIFIC NOTE
                  </div>
                  <p className="text-[12px] text-[var(--silver)] leading-relaxed">{results.sexNote}</p>
                </div>
              )}

              {/* Age note */}
              {results.ageNote && (
                <div className="rounded-xl p-3 border" style={{ background: 'rgba(200,168,75,0.06)', borderColor: 'rgba(200,168,75,0.25)' }}>
                  <div className="font-mono text-[9px] text-[var(--gold)] tracking-widest uppercase mb-1.5">
                    AGE-SPECIFIC NOTE
                  </div>
                  <p className="text-[12px] text-[var(--silver)] leading-relaxed">{results.ageNote}</p>
                </div>
              )}

              {/* Risk flags */}
              {results.flags.length > 0 ? (
                <div className="space-y-2">
                  <div className="font-mono text-[9px] text-[var(--muted)] tracking-widest uppercase px-1">
                    RISK FLAGS DETECTED — {results.flags.length} INTERACTION{results.flags.length > 1 ? 'S' : ''}
                  </div>
                  {results.flags.map((flag, i) => {
                    const cfg = flagLevelConfig[flag.level]
                    return (
                      <div
                        key={i}
                        className="rounded-xl p-3 border"
                        style={{ background: cfg.bg, borderColor: cfg.border }}
                      >
                        <div className="flex items-start gap-2 mb-2">
                          {cfg.icon}
                          <div>
                            <div className="font-mono text-[10px] font-bold tracking-widest uppercase" style={{ color: cfg.color }}>
                              {flag.level.toUpperCase()} — {flag.label}
                            </div>
                          </div>
                        </div>
                        <p className="text-[12px] leading-relaxed pl-6" style={{ color: cfg.color === '#FF4444' ? '#FF8888' : 'var(--silver)' }}>
                          {flag.analysis}
                        </p>
                      </div>
                    )
                  })}
                </div>
              ) : conditions.length > 0 ? (
                <div className="rounded-xl p-3 border" style={{ background: 'rgba(27,158,142,0.06)', borderColor: 'rgba(27,158,142,0.25)' }}>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[var(--teal)]" />
                    <span className="font-mono text-[10px] text-[var(--teal)] tracking-widest uppercase font-bold">
                      No specific interactions flagged
                    </span>
                  </div>
                  <p className="text-[12px] text-[var(--silver)] mt-1.5 pl-6">
                    No known interactions between {selectedCompound.name} and your selected conditions in the research literature. Standard protocol applies.
                  </p>
                </div>
              ) : null}

              {/* Disclaimer */}
              <div className="text-center pt-1">
                <p className="font-mono text-[9px] text-[#3A4E60] leading-relaxed">
                  For research reference only. Not medical advice. Always consult a qualified physician before use.
                </p>
              </div>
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
