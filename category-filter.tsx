'use client'

import { haptic } from '@/lib/feedback'

// One distinct color per category — all compounds in the same category share this color.
// Synchronized with compound color fields in compounds.ts.
export const CATEGORY_COLORS: Record<string, string> = {
  'All':                 '#8FA0B0',
  'Healing':             '#0E9C7A',
  'GH & Muscle':         '#6C35A0',
  'Fat Loss':            '#E07B20',
  'Performance':         '#1A7FCC',
  'Longevity':           '#1FA84A',
  'Immune':              '#2A94D8',
  'Cognitive':           '#7048D8',
  'Sexual & Aesthetic':  '#C4283A',
}

interface CategoryFilterProps {
  categories: readonly string[]
  selected: string
  onSelect: (category: string) => void
}

export function CategoryFilter({ categories, selected, onSelect }: CategoryFilterProps) {
  return (
    <div className="px-3.5 pb-4 overflow-x-auto scrollbar-hide" style={{ WebkitOverflowScrolling: 'touch' as any }}>
      <div className="flex gap-2">
        {categories.map((category) => {
          const isActive = selected === category
          const hex      = CATEGORY_COLORS[category] || '#8FA0B0'
          const r = parseInt(hex.slice(1,3), 16)
          const g = parseInt(hex.slice(3,5), 16)
          const b = parseInt(hex.slice(5,7), 16)

          return (
            <button
              key={category}
              onClick={() => {
                haptic('light')
                onSelect(category)
              }}
              className="shrink-0 font-mono tracking-wider rounded-full transition-all no-select active:scale-[0.97]"
              style={{
                fontSize:   'clamp(0.55rem, 2.5vw, 0.625rem)',
                padding:    'clamp(4px, 1.5vw, 6px) clamp(8px, 3vw, 12px)',
                whiteSpace: 'nowrap',
                background: isActive ? `rgba(${r},${g},${b},0.18)` : 'var(--text-04)',
                border:     isActive ? `1px solid rgba(${r},${g},${b},0.75)` : '1px solid var(--border)',
                color:      isActive ? hex : 'var(--silver)',
                boxShadow:  isActive ? `0 0 10px rgba(${r},${g},${b},0.28)` : 'none',
                fontWeight: isActive ? 700 : 500,
                transition: 'all 0.18s ease',
              }}
            >
              {category}
            </button>
          )
        })}
      </div>
    </div>
  )
}
