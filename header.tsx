'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HOMESCREEN_LOGO_180 } from '@/lib/logo'

interface HeaderProps {
  mode?: 'advanced' | 'beginner'
  onModeSelect?: () => void
  contextLabel?: string
}

export function Header({ mode, onModeSelect, contextLabel }: HeaderProps) {
  const [fading, setFading] = useState(false)
  const isResearch = mode === 'advanced'
  const accentColor = isResearch ? 'var(--teal)' : 'var(--gold)'
  const accentBg   = isResearch ? 'rgba(27,158,142,0.12)' : 'rgba(200,168,75,0.12)'
  const accentBorder = isResearch ? 'rgba(27,158,142,0.45)' : 'rgba(200,168,75,0.45)'

  const handleModeSelect = () => {
    if (fading) return
    setFading(true)
    setTimeout(() => {
      setFading(false)
      onModeSelect?.()
    }, 1000)
  }

  return (
    <>
      {/* Full-screen fade-out curtain */}
      <AnimatePresence>
        {fading && (
          <motion.div
            className="fixed inset-0 z-[100] bg-[var(--bg)] pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: 'easeInOut' }}
          />
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-50 border-b border-[var(--border)] px-3 py-3 flex items-center justify-between min-w-0"
        style={{
          background: 'var(--bg)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
        }}
      >
        {/* Logo + brand */}
        <div className="flex items-center gap-2 min-w-0 flex-shrink-0">
          <img
            src={HOMESCREEN_LOGO_180}
            alt="PXP"
            style={{
              width: '28px',
              height: '28px',
              objectFit: 'contain',
              display: 'block',
              mixBlendMode: 'lighten',
            }}
          />
          <div className="font-serif font-bold tracking-wide text-[var(--white)]" style={{ fontSize: "clamp(0.95rem, 4vw, 1.125rem)", whiteSpace: "nowrap" }}>
            Plan<span style={{ color: accentColor }}>X</span> Peptides
          </div>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-1.5 flex-shrink-0 min-w-0">
          {/* Context label */}
          {contextLabel && (
            <div
              className="font-mono text-[9px] px-2 py-0.5 rounded-full tracking-widest"
              style={{
                border: `1px solid ${accentBorder}`,
                color: accentColor,
                background: accentBg,
                maxWidth: 'min(130px, 28vw)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {contextLabel}
            </div>
          )}

          {/* MODE SELECT — single high-contrast button */}
          {mode && onModeSelect && (
            <motion.button
              onClick={handleModeSelect}
              whileTap={{ scale: 0.94 }}
              disabled={fading}
              className="font-mono font-bold px-2.5 py-1.5 rounded-lg uppercase no-select" style={{ fontSize: "clamp(0.5rem, 2.2vw, 0.5625rem)", letterSpacing: "0.08em" }}
              style={{
                background: 'var(--text-10)',
                border: '1.5px solid var(--text-35)',
                color: 'var(--white)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                boxShadow: '0 0 12px var(--text-06)',
                letterSpacing: '0.08em',
              }}
            >
              MODE SELECT
            </motion.button>
          )}
        </div>
      </header>
    </>
  )
}
