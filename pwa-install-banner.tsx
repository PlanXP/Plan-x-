'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HOMESCREEN_LOGO_180 } from '@/lib/logo'

// ─── Persistence ──────────────────────────────────────────────────────────────
const KEY     = 'planx_pwa_v3'
const TTL     = 24 * 60 * 60 * 1000

function wasAcknowledged(): boolean {
  try {
    const v = localStorage.getItem(KEY)
    return !!v && Date.now() < parseInt(v, 10)
  } catch { return false }
}
function acknowledge() {
  try { localStorage.setItem(KEY, String(Date.now() + TTL)) } catch { /**/ }
}
function isStandalone(): boolean {
  if (typeof window === 'undefined') return false
  if ((window.navigator as any).standalone === true) return true
  if (window.matchMedia('(display-mode: standalone)').matches) return true
  if (window.matchMedia('(display-mode: fullscreen)').matches) return true
  return false
}

// ─── Device detection ─────────────────────────────────────────────────────────
type Device =
  | 'ios_safari' | 'ios_wrong'
  | 'android_chrome' | 'android_samsung' | 'android_edge'
  | 'android_no_install' | 'desktop_chrome' | 'desktop_edge'
  | 'desktop_safari_mac' | 'desktop_no_install'

function detect(): Device {
  const ua = navigator.userAgent
  const iOS     = /iphone|ipad|ipod/i.test(ua)
  const android = /android/i.test(ua)
  if (iOS) {
    const safari = /safari/i.test(ua) && !/crios|fxios|edgios|chrome/i.test(ua)
    return safari ? 'ios_safari' : 'ios_wrong'
  }
  if (android) {
    if (/samsungbrowser/i.test(ua)) return 'android_samsung'
    if (/edg\//i.test(ua))          return 'android_edge'
    if (/chrome/i.test(ua))         return 'android_chrome'
    return 'android_no_install'
  }
  if (/edg\//i.test(ua))   return 'desktop_edge'
  if (/chrome/i.test(ua))  return 'desktop_chrome'
  if (/safari/i.test(ua))  return 'desktop_safari_mac'
  return 'desktop_no_install'
}

// ─── Step content ─────────────────────────────────────────────────────────────
type Step = { n: string; title: string; body: string; hl?: string; showShareIcon?: boolean }

type Cfg = {
  canInstall: boolean
  chip: string
  headline: string
  sub: string
  steps: Step[]
  note: string
}

function cfg(d: Device): Cfg {
  switch(d) {
    case 'ios_safari': return {
      canInstall: true,
      chip: 'iPhone & iPad · Safari',
      headline: 'Add to Home Screen',
      sub: 'Install PlanX in seconds — no App Store, no account. Works like a native app.',
      steps: [
        { n:'1', title:'Tap Share',           body:'Tap the Share button at the bottom of your Safari browser.', hl:'Share', showShareIcon: true },
        { n:'2', title:'Add to Home Screen',  body:'Scroll down in the menu and tap "Add to Home Screen".', hl:'Add to Home Screen' },
        { n:'3', title:'Tap Add',             body:'Tap Add in the top-right corner to finish installing.', hl:'Add' },
      ],
      note: 'Safari on iPhone and iPad is the only browser that supports installation.',
    }
    case 'ios_wrong': return {
      canInstall: false,
      chip: 'iPhone & iPad · Switch to Safari',
      headline: 'Open This in Safari',
      sub: 'On iPhone and iPad, only Safari can install web apps. Copy this link and open it in Safari.',
      steps: [
        { n:'1', title:'Copy This Link',     body:'Tap and hold the address bar, then copy the full link.' },
        { n:'2', title:'Open Safari',        body:'Open Safari — the compass icon on your iPhone home screen.', hl:'Safari' },
        { n:'3', title:'Paste and Go',       body:'Paste the link into Safari\'s address bar and tap Go.' },
        { n:'4', title:'Install',            body:'Tap Share → Add to Home Screen → Add.', hl:'Add to Home Screen', showShareIcon: true },
      ],
      note: 'Apple only allows Safari to install apps on iPhone and iPad.',
    }
    case 'android_chrome': return {
      canInstall: true,
      chip: 'Android · Chrome',
      headline: 'Add to Home Screen',
      sub: 'Install PlanX as a standalone app — full-screen, fast, always one tap away.',
      steps: [
        { n:'1', title:'Open the Menu',      body:'Tap the three-dot menu ⋮ in the top-right corner of Chrome.', hl:'three-dot menu ⋮' },
        { n:'2', title:'Add to Home Screen', body:'Tap "Add to Home screen" from the dropdown.', hl:'Add to Home screen' },
        { n:'3', title:'Tap Add',            body:'Confirm by tapping Add in the dialog that appears.', hl:'Add' },
      ],
      note: 'Chrome on Android supports full PWA installation.',
    }
    case 'android_samsung': return {
      canInstall: true,
      chip: 'Android · Samsung Internet',
      headline: 'Add to Home Screen',
      sub: 'Install PlanX directly from Samsung Internet.',
      steps: [
        { n:'1', title:'Open the Menu',      body:'Tap the three-line menu ≡ at the bottom of Samsung Internet.', hl:'three-line menu ≡' },
        { n:'2', title:'Add Page To',        body:'Tap "Add page to" then select "Home screen".', hl:'Home screen' },
        { n:'3', title:'Tap Add',            body:'Tap Add to complete installation.', hl:'Add' },
      ],
      note: 'Samsung Internet supports PWA installation on Galaxy devices.',
    }
    case 'android_edge': return {
      canInstall: true,
      chip: 'Android · Edge',
      headline: 'Add to Home Screen',
      sub: 'Install PlanX as a standalone app from Microsoft Edge on Android.',
      steps: [
        { n:'1', title:'Open the Menu',      body:'Tap the three-dot menu ⋮ at the bottom of Edge.', hl:'three-dot menu ⋮' },
        { n:'2', title:'Add to Home Screen', body:'Tap "Add to Home screen" from the menu.', hl:'Add to Home screen' },
        { n:'3', title:'Confirm',            body:'Tap Add to confirm installation.', hl:'Add' },
      ],
      note: 'Edge on Android supports PWA installation.',
    }
    case 'android_no_install': return {
      canInstall: false,
      chip: 'Android · Open in Chrome',
      headline: 'Switch to Chrome',
      sub: 'Your current browser cannot install web apps on Android. Open this link in Chrome instead.',
      steps: [
        { n:'1', title:'Copy the Link',      body:'Copy the PlanX URL from your current browser.' },
        { n:'2', title:'Open Chrome',        body:'Open Google Chrome on your Android device.', hl:'Google Chrome' },
        { n:'3', title:'Install',            body:'Tap the menu ⋮ → Add to Home screen → Add.', hl:'Add to Home screen' },
      ],
      note: 'Chrome or Samsung Internet required for Android installation.',
    }
    case 'desktop_chrome':
    case 'desktop_edge': {
      const b = d === 'desktop_edge' ? 'Edge' : 'Chrome'
      return {
        canInstall: true,
        chip: `Desktop · ${b}`,
        headline: 'Install as a Desktop App',
        sub: `Install PlanX as a standalone window from ${b} — no browser bars, total focus.`,
        steps: [
          { n:'1', title:'Find the Install Icon', body:`Look for the install icon ⊕ on the right side of the ${b} address bar.`, hl:'install icon ⊕' },
          { n:'2', title:'Click Install',         body:'Click it, then click Install in the prompt that appears.', hl:'Install' },
          { n:'3', title:'Launch',                body:'PlanX opens as a standalone desktop window. Pin it to your taskbar.' },
        ],
        note: `${b} on desktop supports full PWA installation.`,
      }
    }
    case 'desktop_safari_mac': return {
      canInstall: true,
      chip: 'macOS · Safari',
      headline: 'Add to Your Dock',
      sub: 'Install PlanX as a Mac app from Safari — requires macOS Sonoma or later.',
      steps: [
        { n:'1', title:'Click File',    body:'In Safari, click File in the menu bar at the top of your screen.', hl:'File' },
        { n:'2', title:'Add to Dock',  body:'Select "Add to Dock…" from the File menu.', hl:'Add to Dock…' },
        { n:'3', title:'Click Add',    body:'Click Add to install PlanX in your Mac Dock.', hl:'Add' },
      ],
      note: 'Requires macOS Sonoma (14) and Safari 17 or later.',
    }
    default: return {
      canInstall: false,
      chip: 'Install Guide',
      headline: 'Install PlanX',
      sub: 'Open PlanX in Chrome, Edge, or Safari to install it as a standalone app.',
      steps: [
        { n:'1', title:'Use a Supported Browser', body:'Open this link in Chrome, Edge, or Safari (Mac).', hl:'Chrome, Edge, or Safari' },
        { n:'2', title:'Find the Install Prompt', body:'Look for the install icon ⊕ in the browser address bar.', hl:'install icon ⊕' },
        { n:'3', title:'Install',                 body:'Click it and confirm to install PlanX.', hl:'Install' },
      ],
      note: 'Chrome, Edge, or Safari on macOS Sonoma required.',
    }
  }
}

// ─── Component ────────────────────────────────────────────────────────────────
// 'gate' = deciding whether to show (blank screen while checking)
// 'show' = showing the install screen
// 'pass' = decided not to show — render nothing, children visible
type State = 'gate' | 'show' | 'pass'

interface Props {
  children: React.ReactNode
}

export function PWAInstallBanner({ children }: Props) {
  const [state,  setState]  = useState<State>('gate')
  const [screen, setScreen] = useState<'install' | 'warning'>('install')
  const [config, setConfig] = useState<Cfg | null>(null)

  useEffect(() => {
    // This runs synchronously on mount — before browser paints children
    if (isStandalone() || wasAcknowledged()) {
      setState('pass')
    } else {
      setConfig(cfg(detect()))
      setState('show')
    }
  }, [])

  const DISPLAY = '-apple-system,"SF Pro Display","Helvetica Neue",Arial,sans-serif'
  const BODY    = '-apple-system,"SF Pro Text","Helvetica Neue",Arial,sans-serif'
  const MONO    = 'ui-monospace,SFMono-Regular,"SF Mono",Consolas,monospace'

  // While checking — render a black screen so nothing bleeds through
  if (state === 'gate') {
    return <div style={{ position: 'fixed', inset: 0, background: '#000', zIndex: 600 }} />
  }

  // Check passed — render children normally
  if (state === 'pass') {
    return <>{children}</>
  }

  // Show install gate — children are NOT rendered
  const accent   = config!.canInstall ? '#007AFF' : '#FF9500'
  const accentBg = config!.canInstall ? '#EBF4FF' : '#FFF3E0'

  function renderBody(body: string, hl?: string) {
    if (!hl) return body
    const parts = body.split(hl)
    return parts.reduce<React.ReactNode[]>((acc, p, i) => {
      if (i === 0) return [p]
      return [...acc, <span key={i} style={{ color: accent, fontWeight: 600 }}>{hl}</span>, p]
    }, [])
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 600,
        background: '#F5F5F7',
        overflowY: 'auto',
        WebkitOverflowScrolling: 'touch' as any,
      }}
    >
      <AnimatePresence mode="wait">

        {/* ══ INSTALL SCREEN ═════════════════════════════════════════════════ */}
        {screen === 'install' && (
          <motion.div
            key="install"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              minHeight: '100vh',
              paddingTop: 'max(52px, env(safe-area-inset-top))',
              paddingBottom: 'max(36px, env(safe-area-inset-bottom))',
            }}
          >
            {/* ── Hero ────────────────────────────────────────────────────── */}
            <div style={{ padding: '8px 28px 32px', textAlign: 'center' }}>

              {/* App icon — real PXP logo */}
              <img
                src={HOMESCREEN_LOGO_180}
                alt="PlanX Peptides"
                style={{
                  width: 90, height: 90,
                  borderRadius: 20,
                  boxShadow: '0 8px 32px rgba(0,0,0,0.22), 0 2px 8px rgba(0,0,0,0.10)',
                  display: 'block',
                  margin: '0 auto 20px',
                  objectFit: 'cover',
                }}
              />

              {/* No device chip — works for all devices */}

              {/* Headline */}
              <h1 style={{
                fontFamily: DISPLAY,
                fontSize: 'clamp(30px, 8.5vw, 38px)',
                fontWeight: 700, color: '#1D1D1F',
                letterSpacing: '-0.028em', lineHeight: 1.07,
                margin: '0 0 14px',
              }}>
                {config!.headline}
              </h1>

              {/* Sub */}
              <p style={{
                fontFamily: BODY,
                fontSize: 'clamp(16px, 4.2vw, 18px)',
                color: '#6E6E73', lineHeight: 1.55,
                letterSpacing: '-0.012em',
                maxWidth: 295, margin: '0 auto',
              }}>
                {config!.sub}
              </p>
            </div>

            {/* ── Steps card ─────────────────────────────────────────────── */}
            <div style={{ padding: '0 16px', flex: 1 }}>
              <div style={{ maxWidth: 400, margin: '0 auto' }}>
                <div style={{
                  background: '#FFFFFF', borderRadius: 20,
                  boxShadow: '0 2px 20px rgba(0,0,0,0.08), 0 1px 0 rgba(0,0,0,0.04)',
                  overflow: 'hidden',
                }}>
                  {config!.steps.map((step, i) => (
                    <div key={i}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, padding: '18px 20px' }}>
                        {/* Number bubble */}
                        <div style={{
                          width: 34, height: 34, borderRadius: '50%',
                          background: accent, flexShrink: 0, marginTop: 1,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <span style={{ fontFamily: DISPLAY, fontSize: 15, fontWeight: 700, color: '#fff', lineHeight: 1 }}>
                            {step.n}
                          </span>
                        </div>
                        {/* Text */}
                        <div style={{ flex: 1 }}>
                          <div style={{ fontFamily: DISPLAY, fontSize: 16, fontWeight: 600, color: '#1D1D1F', marginBottom: 3, letterSpacing: '-0.012em' }}>
                            {step.title}
                          </div>
                          <div style={{ fontFamily: BODY, fontSize: 14, color: '#6E6E73', lineHeight: 1.5, letterSpacing: '-0.006em', display: 'flex', alignItems: 'center', flexWrap: 'wrap' as const, gap: 4 }}>
                            {renderBody(step.body, step.hl)}
                            {step.showShareIcon && (
                              <span
                                style={{
                                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                                  width: 28, height: 28, borderRadius: 6,
                                  background: '#007AFF',
                                  marginLeft: 6, flexShrink: 0,
                                  verticalAlign: 'middle',
                                }}
                              >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8"/>
                                  <polyline points="16 6 12 2 8 6"/>
                                  <line x1="12" y1="2" x2="12" y2="15"/>
                                </svg>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      {i < config!.steps.length - 1 && (
                        <div style={{ height: 1, background: '#F2F2F7', marginLeft: 70 }} />
                      )}
                    </div>
                  ))}
                </div>

                {/* Note */}
                <p style={{ fontFamily: BODY, fontSize: 12, color: '#C7C7CC', textAlign: 'center', marginTop: 14, lineHeight: 1.5, padding: '0 8px' }}>
                  {config!.note}
                </p>
              </div>
            </div>

            {/* ── Bottom ─────────────────────────────────────────────────── */}
            <div style={{ textAlign: 'center', paddingTop: 24, padding: '24px 20px 0' }}>
              <button
                onClick={() => setScreen('warning')}
                style={{
                  fontFamily: BODY, fontSize: 15,
                  color: '#C7C7CC', background: 'none',
                  border: 'none', padding: '10px 28px',
                  cursor: 'pointer', letterSpacing: '-0.01em',
                }}
              >
                Continue without installing
              </button>
            </div>
          </motion.div>
        )}

        {/* ══ WARNING SCREEN ══════════════════════════════════════════════════ */}
        {screen === 'warning' && (
          <motion.div
            key="warning"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              minHeight: '100vh', padding: '0 20px',
              paddingTop: 'max(60px, env(safe-area-inset-top))',
              paddingBottom: 'max(40px, env(safe-area-inset-bottom))',
            }}
          >
            <div style={{ width: '100%', maxWidth: 360 }}>

              {/* Icon */}
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
                <div style={{
                  width: 68, height: 68, borderRadius: '50%',
                  background: '#FFF3E0',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FF9500" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                    <line x1="12" y1="9" x2="12" y2="13"/>
                    <line x1="12" y1="17" x2="12.01" y2="17"/>
                  </svg>
                </div>
              </div>

              <h2 style={{ fontFamily: DISPLAY, fontSize: 28, fontWeight: 700, color: '#1D1D1F', textAlign: 'center', letterSpacing: '-0.022em', marginBottom: 10 }}>
                Limited Experience
              </h2>
              <p style={{ fontFamily: BODY, fontSize: 16, color: '#6E6E73', textAlign: 'center', lineHeight: 1.55, letterSpacing: '-0.012em', marginBottom: 28 }}>
                Running in a browser limits what PlanX can do.
              </p>

              {/* Limitations table */}
              <div style={{ background: '#FFFFFF', borderRadius: 18, overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.07)', marginBottom: 24 }}>
                {[
                  { label: 'Full-screen mode',  detail: 'Not available' },
                  { label: 'Session data',       detail: 'May not persist' },
                  { label: 'Offline access',     detail: 'Not supported' },
                  { label: 'Performance',        detail: 'Reduced' },
                ].map((row, i, arr) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '16px 20px',
                    borderBottom: i < arr.length - 1 ? '1px solid #F2F2F7' : 'none',
                  }}>
                    <span style={{ fontFamily: BODY, fontSize: 15, color: '#1D1D1F', letterSpacing: '-0.01em' }}>{row.label}</span>
                    <span style={{ fontFamily: BODY, fontSize: 14, color: '#FF3B30', fontWeight: 500, letterSpacing: '-0.006em' }}>{row.detail}</span>
                  </div>
                ))}
              </div>

              {/* Primary CTA */}
              <button
                onClick={() => setScreen('install')}
                style={{
                  width: '100%', padding: '17px 0',
                  fontFamily: DISPLAY, fontSize: 17, fontWeight: 600,
                  color: '#FFFFFF', background: '#007AFF',
                  border: 'none', borderRadius: 14, cursor: 'pointer',
                  letterSpacing: '-0.012em', marginBottom: 12,
                  boxShadow: '0 4px 16px rgba(0,122,255,0.3)',
                }}
              >
                View Install Guide
              </button>

              {/* Ghost CTA */}
              <button
                onClick={() => { acknowledge(); setState('pass') }}
                style={{
                  width: '100%', padding: '14px 0',
                  fontFamily: BODY, fontSize: 16,
                  color: '#AEAEB2', background: 'none',
                  border: 'none', cursor: 'pointer',
                  letterSpacing: '-0.01em',
                }}
              >
                Continue Anyway
              </button>

            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  )
}
