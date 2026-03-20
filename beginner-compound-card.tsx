'use client'

import { ChevronDown, Star } from 'lucide-react'
import type { Compound } from '@/lib/compounds'
import { hexToRgba } from '@/lib/compounds'
import { haptic } from '@/lib/feedback'

// Plain English summaries for each compound
const BEGINNER_CONTENT: Record<string, {
  whatItIs: string
  whatItDoes: string[]
  howToUse: string
  goodFor: string
  simpleStack: string
}> = {
  'BPC-157': {
    whatItIs: 'A small protein that naturally occurs in your stomach. Scientists have found it helps the body heal faster.',
    whatItDoes: [
      'Speeds up healing of tendons, ligaments, and muscles after injury',
      'Helps repair the gut lining — useful if you have stomach or digestive issues',
      'Reduces inflammation throughout the body',
      'May improve mood and brain health',
    ],
    howToUse: 'Injected under the skin (subcutaneous) once or twice a day. A common starting dose is 250 mcg per injection. Typical cycle is 4–8 weeks.',
    goodFor: 'Anyone recovering from an injury, dealing with gut problems, or wanting faster recovery from training.',
    simpleStack: 'Works very well with TB-500 for injury recovery. Pairs with KPV for gut healing.',
  },
  'TB-500': {
    whatItIs: 'A fragment of a protein found throughout your body. It helps cells move to where healing is needed.',
    whatItDoes: [
      'Reaches injured tissue anywhere in the body from a single injection',
      'Restores flexibility and range of motion in stiff joints',
      'Reduces scar tissue formation',
      'Promotes new blood vessel growth to injured areas',
    ],
    howToUse: 'Injected under the skin twice a week for the first 4 weeks (loading phase), then once every 2–4 weeks. Common dose is 2–2.5 mg per injection.',
    goodFor: 'Chronic injuries that haven\'t healed, stiff joints, or post-surgery recovery.',
    simpleStack: 'Best combined with BPC-157 for the most effective healing protocol available.',
  },
  'CJC-1295 No DAC': {
    whatItIs: 'A compound that tells your pituitary gland to release more growth hormone — the natural way, in pulses.',
    whatItDoes: [
      'Increases your natural growth hormone levels without suppressing your body\'s own production',
      'Improves body composition — more muscle, less fat over time',
      'Dramatically improves sleep quality',
      'Speeds up recovery from training and injury',
    ],
    howToUse: 'Injected under the skin on an empty stomach — before bed is most effective. Common dose is 100–200 mcg. Always used together with Ipamorelin.',
    goodFor: 'Anyone wanting better body composition, improved sleep, and faster recovery. Always paired with Ipamorelin.',
    simpleStack: 'Must be used with Ipamorelin — they work together in the same injection for the best results.',
  },
  'Ipamorelin': {
    whatItIs: 'A compound that triggers growth hormone release from the pituitary — the cleanest option available with no side effects on cortisol or appetite.',
    whatItDoes: [
      'Releases growth hormone cleanly without raising stress hormones',
      'Improves deep sleep quality significantly',
      'Helps build lean muscle and burn fat over time',
      'No hunger spikes unlike older growth hormone peptides',
    ],
    howToUse: 'Injected under the skin on an empty stomach — morning, before training, or before bed. Dose: 100–200 mcg. Always combined with CJC-1295 No DAC.',
    goodFor: 'Anyone looking for improved body composition, better sleep, and recovery without unwanted side effects.',
    simpleStack: 'Use in the same syringe as CJC-1295 No DAC every time. This is the gold-standard beginner growth hormone stack.',
  },
  'Tesamorelin': {
    whatItIs: 'An FDA-approved compound (sold as Egrifta) that stimulates growth hormone and is specifically known for reducing belly fat.',
    whatItDoes: [
      'Clinically proven to reduce visceral (belly) fat by 15–20%',
      'Raises growth hormone and IGF-1 to healthy youthful levels',
      'Improves cholesterol and cardiovascular markers',
      'Has early research showing memory and cognitive improvement',
    ],
    howToUse: 'Injected under the skin before bed into abdominal fat. Standard dose is 1–2 mg once daily. Minimum 12 weeks for results.',
    goodFor: 'Those whose primary goal is reducing stubborn belly fat while improving overall body composition.',
    simpleStack: 'Combine with Ipamorelin instead of CJC-1295 when fat loss is the main goal.',
  },
  'Retatrutide': {
    whatItIs: 'A next-generation weight loss compound that works on three different receptors at once — more powerful than Ozempic or Mounjaro.',
    whatItDoes: [
      'Reduces appetite significantly',
      'Clinical trials showed approximately 24% total bodyweight reduction',
      'Improves blood sugar control',
      'Reduces liver fat',
    ],
    howToUse: 'Injected once weekly. Start very low (1–2 mg) and increase gradually over 8–12 weeks. Maximum studied dose is 12 mg/week. Dose escalation is not optional — skipping it causes severe nausea.',
    goodFor: 'Anyone with a significant amount of weight to lose who is committed to a structured escalation protocol.',
    simpleStack: 'Combine with Ipamorelin/CJC-1295 to preserve muscle while losing fat.',
  },
  'PT-141': {
    whatItIs: 'An FDA-approved compound (sold as Vyleesi) that works in the brain to improve sexual desire and function — unlike Viagra which only affects blood flow.',
    whatItDoes: [
      'Improves sexual desire and arousal in both men and women',
      'Works even when Viagra or Cialis hasn\'t helped',
      'Effects last 6–12 hours from a single dose',
      'FDA approved for women with low sexual desire',
    ],
    howToUse: 'Injected under the skin 45–90 minutes before activity. Start at 0.5 mg to test tolerance, then 1–1.5 mg. No more than once every 72 hours.',
    goodFor: 'Anyone experiencing reduced libido or sexual dysfunction. Works for both men and women.',
    simpleStack: 'Can be combined with Tadalafil (Cialis) for the most comprehensive sexual performance protocol.',
  },
  'Melanotan II': {
    whatItIs: 'A compound that activates pigment cells in your skin to produce a natural-looking tan — without needing UV exposure.',
    whatItDoes: [
      'Produces a deep, natural-looking tan',
      'Provides some protection from UV damage',
      'Reduces appetite',
      'Has libido-enhancing effects',
    ],
    howToUse: 'Injected under the skin before bed to reduce nausea. Start at 0.25 mg and build up to 0.5 mg daily for 1–2 weeks. Then maintain with 0.5–1 mg every 2–3 days.',
    goodFor: 'Anyone wanting a natural tan with UV protection and appetite suppression as a bonus.',
    simpleStack: 'Can be combined with Retatrutide for additional appetite suppression during a fat loss phase.',
  },
  'Selank': {
    whatItIs: 'A synthetic compound based on a natural immune protein. It reduces anxiety and improves focus — without sedation or dependency.',
    whatItDoes: [
      'Reduces anxiety without making you drowsy or dependent',
      'Improves memory, focus, and mental clarity',
      'Stabilises mood without emotional blunting',
      'Supports immune function',
    ],
    howToUse: 'Can be used as a nasal spray (2–3 drops per nostril) or injected. Dose is 250–500 mcg twice daily. Works within 20–40 minutes intranasally.',
    goodFor: 'Anyone dealing with anxiety, brain fog, or wanting sharper mental performance without the risks of traditional anxiolytics.',
    simpleStack: 'Pairs well with NAD+ for mental energy and clarity.',
  },
  'GHK-Cu': {
    whatItIs: 'A natural copper-containing protein that your body produces — but levels decline significantly with age. It promotes collagen and tissue repair.',
    whatItDoes: [
      'Stimulates collagen production — improves skin firmness and reduces fine lines',
      'Promotes hair follicle growth — comparable to Minoxidil in research',
      'Reduces scar tissue formation',
      'Has anti-ageing effects at a cellular level',
    ],
    howToUse: 'Can be injected (1–2 mg daily) or applied topically (1–3% cream). For hair loss, inject into the scalp or use topically with a derma roller.',
    goodFor: 'Anyone focused on anti-ageing, skin quality, hair loss, or scar reduction.',
    simpleStack: 'Works very well with BPC-157 and TB-500 for a comprehensive healing and anti-ageing combination.',
  },
  'NAD+': {
    whatItIs: 'A molecule found in every cell of your body that declines by about 50% between age 20 and 50. It powers your cells and helps repair DNA.',
    whatItDoes: [
      'Restores cellular energy — many describe it as "energy behind the eyes"',
      'Activates longevity pathways (sirtuins)',
      'Improves insulin sensitivity',
      'Supports brain health and cognitive clarity',
    ],
    howToUse: 'Injected under the skin 50–100 mg daily or every other day. Can also be given intravenously in a clinic. Take in the morning only — it\'s energising and will disrupt sleep if taken late.',
    goodFor: 'Anyone wanting more energy, better metabolism, and to slow the ageing process at a cellular level.',
    simpleStack: 'The definitive longevity stack combined with MOTS-C.',
  },
  'MOTS-C': {
    whatItIs: 'A unique peptide encoded in your mitochondrial DNA — the energy factories of your cells. It mimics the metabolic benefits of exercise.',
    whatItDoes: [
      'Drives glucose into muscles for energy — independent of insulin',
      'Increases physical endurance and exercise capacity',
      'Promotes new mitochondria production (more cellular energy)',
      'Has anti-ageing effects in skeletal muscle',
    ],
    howToUse: 'Injected under the skin 5–10 mg daily or 3–5 times per week. Best taken 30–60 minutes before exercise.',
    goodFor: 'Anyone wanting more energy, better exercise performance, and improved metabolic health.',
    simpleStack: 'Best combined with NAD+ for the most complete cellular energy and longevity protocol.',
  },
  'Thymosin Alpha-1': {
    whatItIs: 'A natural thymic peptide that your immune system uses to educate T-cells. Approved in over 35 countries as Zadaxin for immune conditions.',
    whatItDoes: [
      'Strengthens T-cell production — the frontline soldiers of your immune system',
      'Enhances natural killer cell activity against viruses',
      'Approved for hepatitis B and hepatitis C treatment in 35+ countries',
      'Reduces chronic low-grade inflammation',
    ],
    howToUse: 'Injected under the skin twice weekly. Dose is 0.5–1.6 mg per injection. During acute illness, can be used daily for 7–14 days.',
    goodFor: 'Anyone with a weakened immune system, frequent illness, or wanting to optimise immune function.',
    simpleStack: 'Pairs powerfully with BPC-157 for a comprehensive immune and healing protocol.',
  },
  'KPV': {
    whatItIs: 'A tiny three-amino-acid fragment of a natural hormone. It works inside the cell nucleus to switch off the genes responsible for inflammation.',
    whatItDoes: [
      'Directly reduces gut inflammation — validated for IBD and ulcerative colitis',
      'Has antimicrobial properties against certain pathogens',
      'Can be taken orally for gut conditions — unlike most peptides',
      'Reduces whole-body inflammatory markers',
    ],
    howToUse: 'For gut conditions: taken orally on an empty stomach, 250–500 mcg daily. For systemic effects: injected under the skin. Can be used continuously for chronic gut conditions.',
    goodFor: 'Anyone with gut inflammation, IBD, leaky gut, or chronic systemic inflammation.',
    simpleStack: 'The "Complete Recovery" protocol — KPV + BPC-157 together is the most effective gut healing combination available.',
  },
}

interface BeginnerCompoundCardProps {
  compound: Compound
  index: number
  isOpen: boolean
  onToggle: (name: string) => void
  isVisited?: boolean
}

export function BeginnerCompoundCard({ compound, index, isOpen, onToggle, isVisited }: BeginnerCompoundCardProps) {
  const c = compound
  const content = BEGINNER_CONTENT[c.name]

  if (!content) return null

  return (
    <div
      className={`bg-[var(--surface)] border rounded-xl overflow-hidden transition-colors duration-300 animate-fade-up ${isOpen ? 'border-[var(--border2)]' : 'border-[var(--border)]'}`}
      style={{ 
        animationDelay: `${index * 0.04}s`,
        borderLeftWidth: isVisited && !isOpen ? '3px' : undefined,
        borderLeftColor: isVisited && !isOpen ? 'var(--teal)' : undefined,
      }}
    >
      {/* Header */}
      <button
        className="w-full text-left no-select"
        onClick={() => { onToggle(c.name); haptic('light') }}
        aria-expanded={isOpen}
      >
        <div className={`flex items-center px-4 py-3.5 gap-3 transition-colors ${isOpen ? 'bg-[rgba(27,158,142,0.06)]' : ''}`}>
          <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: c.color, boxShadow: `0 0 6px ${c.color}` }} />
          <div className="flex-1 min-w-0">
            <span className="font-serif text-lg font-bold text-[var(--white)] block leading-tight">{c.name}</span>
            <span className="text-[11px] text-[var(--silver)] block mt-0.5">{content.goodFor.split('.')[0]}</span>
          </div>
          <div className="shrink-0">
            <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full" style={{ backgroundColor: hexToRgba(c.color, 0.35), color: 'var(--white)', border: `1px solid ${hexToRgba(c.color, 0.6)}` }}>
              {c.dose}
            </span>
          </div>
          <ChevronDown className={`w-[18px] h-[18px] text-[var(--muted)] shrink-0 transition-all duration-300 ${isOpen ? 'rotate-180 text-[var(--teal)]' : ''}`} />
        </div>
      </button>

      {/* Body */}
      <div className="grid transition-all duration-350" style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}>
        <div className="overflow-hidden">
          <div className="px-4 pb-5 border-t border-[var(--border)]">

            {/* Category pill */}
            <div className="inline-block mt-3.5 mb-2.5 font-mono text-[9px] tracking-[0.14em] uppercase px-2.5 py-1 rounded-full" style={{ backgroundColor: hexToRgba(c.color, 0.08), color: 'var(--white)', border: `1px solid ${hexToRgba(c.color, 0.5)}` }}>
              {c.category}
            </div>

            {/* What it is */}
            <div className="bg-[var(--bg3)] border border-[var(--border)] rounded-lg overflow-hidden mb-2.5">
              <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border)]" style={{ background: 'var(--text-04)' }}>
                <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--white)] font-bold">WHAT IS IT?</span>
              </div>
              <div className="px-3 pb-3.5 pt-2">
                <p className="text-[13.5px] leading-relaxed text-[var(--white)]">{content.whatItIs}</p>
              </div>
            </div>

            {/* What it does */}
            <div className="bg-[var(--bg3)] border border-[var(--border)] rounded-lg overflow-hidden mb-2.5">
              <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border)]" style={{ background: 'var(--text-04)' }}>
                <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--white)] font-bold">WHAT DOES IT DO?</span>
              </div>
              <div className="px-3 pb-3.5 pt-2">
                <ul className="flex flex-col gap-1.5">
                  {content.whatItDoes.map((item, i) => (
                    <li key={i} className="text-[13px] leading-snug pl-4 relative text-[var(--white)]">
                      <span className="absolute left-0 text-[var(--teal)] text-[12px]">—</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* How to use */}
            <div className="bg-[var(--bg3)] border border-[var(--border)] rounded-lg overflow-hidden mb-2.5">
              <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border)]" style={{ background: 'var(--text-04)' }}>
                <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--white)] font-bold">HOW TO USE IT</span>
              </div>
              <div className="px-3 pb-3.5 pt-2">
                <p className="text-[13px] leading-relaxed text-[var(--white)]">{content.howToUse}</p>
              </div>
            </div>

            {/* Good for */}
            <div className="bg-[var(--bg3)] border border-[var(--border)] rounded-lg overflow-hidden mb-2.5">
              <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border)]" style={{ background: 'var(--text-04)' }}>
                <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--white)] font-bold">BEST FOR</span>
              </div>
              <div className="px-3 pb-3.5 pt-2">
                <p className="text-[13px] leading-relaxed text-[var(--white)]">{content.goodFor}</p>
              </div>
            </div>

            {/* Simple stack */}
            <div className="bg-[var(--bg3)] border border-[var(--border)] rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border)]" style={{ background: 'var(--text-04)' }}>
                <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[var(--white)] font-bold">PAIRS WELL WITH</span>
              </div>
              <div className="px-3 pb-3.5 pt-2">
                <p className="text-[13px] leading-relaxed text-[var(--white)]">{content.simpleStack}</p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
