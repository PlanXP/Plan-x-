export interface Theme {
  name: string
  label: string
  bg: string; bg2: string; bg3: string; surface: string
  border: string; teal: string; tealDim: string
  accent: string; white: string; silver: string
  muted: string; gold: string
  // textRgb: R,G,B of the primary text — '255,255,255' for dark themes, '0,0,0' for light
  textRgb: string
  // isDark: drives body background and color-scheme
  isDark: boolean
}

export const THEMES: Theme[] = [
  // ── ORIGINAL 20 ──────────────────────────────────────────────────────────────
  { name:'CLINICAL',  label:'Clinical',  isDark:true,  textRgb:'245,242,238', bg:'#080C10',bg2:'#0D1219',bg3:'#131B24',surface:'#181F2A',border:'#253040',teal:'#1B9E8E',tealDim:'#13716A',accent:'#2AB5A3',white:'#F5F2EE',silver:'#D8D4CE',muted:'#8FA0B0',gold:'#C8A84B' },
  { name:'OBSIDIAN',  label:'Obsidian',  isDark:true,  textRgb:'255,255,255', bg:'#0A0A0A',bg2:'#111111',bg3:'#1A1A1A',surface:'#222222',border:'#2E2E2E',teal:'#E8E8E8',tealDim:'#AAAAAA',accent:'#FFFFFF',white:'#FFFFFF',silver:'#BBBBBB',muted:'#888888',gold:'#AAAAAA' },
  { name:'PLASMA',    label:'Plasma',    isDark:true,  textRgb:'245,238,255', bg:'#080010',bg2:'#0F001A',bg3:'#180025',surface:'#200030',border:'#3D0060',teal:'#BF00FF',tealDim:'#8800BB',accent:'#E040FF',white:'#F5EEFF',silver:'#D4B8FF',muted:'#9B7FC0',gold:'#FF80FF' },
  { name:'SOLAR',     label:'Solar',     isDark:true,  textRgb:'255,245,224', bg:'#0D0800',bg2:'#160F00',bg3:'#1F1500',surface:'#2A1C00',border:'#4A3000',teal:'#FF9500',tealDim:'#CC7200',accent:'#FFB340',white:'#FFF5E0',silver:'#E8C87A',muted:'#AA8840',gold:'#FFD700' },
  { name:'ARCTIC',    label:'Arctic',    isDark:true,  textRgb:'220,240,255', bg:'#071424',bg2:'#0C1F36',bg3:'#102844',surface:'#163252',border:'#1E4A6E',teal:'#5BC8FF',tealDim:'#1A9FE0',accent:'#88D8FF',white:'#DCF0FF',silver:'#9AC8E8',muted:'#5A88AA',gold:'#FFD060' },
  { name:'CRIMSON',   label:'Crimson',   isDark:true,  textRgb:'255,240,242', bg:'#0D0000',bg2:'#160000',bg3:'#1F0000',surface:'#2A0000',border:'#4A0A0A',teal:'#FF2244',tealDim:'#CC0022',accent:'#FF4466',white:'#FFF0F2',silver:'#FFBBCC',muted:'#AA5566',gold:'#FF8844' },
  { name:'MATRIX',    label:'Matrix',    isDark:true,  textRgb:'239,255,238', bg:'#000800',bg2:'#001200',bg3:'#001A00',surface:'#002200',border:'#004400',teal:'#00FF41',tealDim:'#00BB2E',accent:'#39FF14',white:'#EFFFEE',silver:'#90EE90',muted:'#4A9A4A',gold:'#CCFF00' },
  { name:'COBALT',    label:'Cobalt',    isDark:true,  textRgb:'232,244,255', bg:'#000814',bg2:'#001020',bg3:'#00162E',surface:'#001E3C',border:'#003366',teal:'#4FC3F7',tealDim:'#0288D1',accent:'#80D8FF',white:'#E8F4FF',silver:'#90CAF9',muted:'#4A7A9B',gold:'#FFD54F' },
  { name:'EMBER',     label:'Ember',     isDark:true,  textRgb:'255,248,240', bg:'#0C0500',bg2:'#150900',bg3:'#1E0E00',surface:'#2A1400',border:'#4A2800',teal:'#FF6D00',tealDim:'#E65100',accent:'#FFAB40',white:'#FFF8F0',silver:'#FFCC80',muted:'#AA7040',gold:'#FFE082' },
  { name:'SLATE',     label:'Slate',     isDark:true,  textRgb:'230,237,243', bg:'#0D1117',bg2:'#161B22',bg3:'#1C2128',surface:'#21262D',border:'#30363D',teal:'#58A6FF',tealDim:'#1F6FEB',accent:'#79C0FF',white:'#E6EDF3',silver:'#B1BAC4',muted:'#6E7681',gold:'#E3B341' },
  { name:'SAKURA',    label:'Sakura',    isDark:true,  textRgb:'255,240,245', bg:'#0D0008',bg2:'#150010',bg3:'#1E0018',surface:'#280020',border:'#440035',teal:'#FF69B4',tealDim:'#CC3D8A',accent:'#FFB6C1',white:'#FFF0F5',silver:'#FFB3C6',muted:'#AA66AA',gold:'#FF99CC' },
  { name:'BRONZE',    label:'Bronze',    isDark:true,  textRgb:'255,245,230', bg:'#0A0600',bg2:'#130A00',bg3:'#1C0F00',surface:'#271500',border:'#3D2200',teal:'#CD7F32',tealDim:'#9A5C1A',accent:'#E8A84A',white:'#FFF5E6',silver:'#DEB887',muted:'#9A7030',gold:'#FFD700' },
  { name:'PAPER',     label:'Paper',     isDark:true,  textRgb:'240,234,220', bg:'#1A1714',bg2:'#221F1B',bg3:'#2A2622',surface:'#322E29',border:'#3E3A34',teal:'#E8D9C0',tealDim:'#C4B89A',accent:'#F5ECD8',white:'#F0EADC',silver:'#C4B89A',muted:'#7A7068',gold:'#D4A840' },
  { name:'AURORA',    label:'Aurora',    isDark:true,  textRgb:'224,255,252', bg:'#000D0D',bg2:'#001818',bg3:'#002222',surface:'#002E2E',border:'#004444',teal:'#00E5CC',tealDim:'#00A89A',accent:'#64FFDA',white:'#E0FFFC',silver:'#80DEEA',muted:'#4AABAD',gold:'#F9A825' },
  { name:'NEON',      label:'Neon',      isDark:true,  textRgb:'255,240,255', bg:'#050005',bg2:'#0A000A',bg3:'#100010',surface:'#180018',border:'#330033',teal:'#FF00FF',tealDim:'#CC00CC',accent:'#FF40FF',white:'#FFF0FF',silver:'#DD88DD',muted:'#993399',gold:'#FFFF00' },
  { name:'TITANIUM',  label:'Titanium',  isDark:true,  textRgb:'236,239,241', bg:'#0A0B0C',bg2:'#12141A',bg3:'#1A1D24',surface:'#22262E',border:'#323840',teal:'#B0BEC5',tealDim:'#78909C',accent:'#CFD8DC',white:'#ECEFF1',silver:'#90A4AE',muted:'#607D8B',gold:'#F4D03F' },
  { name:'JADE',      label:'Jade',      isDark:true,  textRgb:'224,255,248', bg:'#000D08',bg2:'#001610',bg3:'#001E18',surface:'#002A20',border:'#004030',teal:'#00BFA5',tealDim:'#00897B',accent:'#1DE9B6',white:'#E0FFF8',silver:'#80CBC4',muted:'#4A9A8A',gold:'#C8E66E' },
  { name:'INFRARED',  label:'Infrared',  isDark:true,  textRgb:'255,245,245', bg:'#0A0000',bg2:'#140000',bg3:'#1E0000',surface:'#2A0800',border:'#400C0C',teal:'#FF4136',tealDim:'#C0392B',accent:'#FF6B6B',white:'#FFF5F5',silver:'#FFAAAA',muted:'#BB5555',gold:'#FFA07A' },
  { name:'VOID',      label:'Void',      isDark:true,  textRgb:'240,234,255', bg:'#000000',bg2:'#050505',bg3:'#0A0A0A',surface:'#0F0F0F',border:'#1A1A1A',teal:'#6600FF',tealDim:'#4400BB',accent:'#8833FF',white:'#F0EAFF',silver:'#9966FF',muted:'#553399',gold:'#AA55FF' },
  { name:'GOLD',      label:'Gold',      isDark:true,  textRgb:'255,250,236', bg:'#0A0800',bg2:'#140F00',bg3:'#1E1500',surface:'#2A1C00',border:'#3D2E00',teal:'#D4AF37',tealDim:'#AA8C1A',accent:'#FFD700',white:'#FFFAEC',silver:'#E8D5A0',muted:'#9A8040',gold:'#FF8C00' },

  // ── 10 NEW EXTRAORDINARY THEMES ──────────────────────────────────────────────
  // 21. DEEP SEA — crushing ocean depth, bioluminescence, absolute pressure
  { name:'DEEP_SEA',  label:'Deep Sea',  isDark:true,  textRgb:'200,240,255', bg:'#000A18',bg2:'#001228',bg3:'#001A38',surface:'#002050',border:'#003060',teal:'#00BFFF',tealDim:'#0077AA',accent:'#40E0FF',white:'#C8F0FF',silver:'#70C0E0',muted:'#2A6A88',gold:'#FFE566' },
  // 22. LAVA — molten rock, magma, volcanic heat
  { name:'LAVA',      label:'Lava',      isDark:true,  textRgb:'255,240,220', bg:'#100000',bg2:'#1E0000',bg3:'#2A0000',surface:'#380000',border:'#600808',teal:'#FF4500',tealDim:'#CC2800',accent:'#FF7700',white:'#FFF0DC',silver:'#FFAA60',muted:'#BB4400',gold:'#FFDD00' },
  // 23. HOLOGRAPHIC — iridescent rainbow shift, like holographic foil
  { name:'HOLO',      label:'Holographic',isDark:true, textRgb:'255,240,255', bg:'#060008',bg2:'#0C0014',bg3:'#140020',surface:'#1C002E',border:'#380050',teal:'#FF00AA',tealDim:'#AA0077',accent:'#00FFDD',white:'#FFF0FF',silver:'#CC88FF',muted:'#7744AA',gold:'#FFEE00' },
  // 24. CHALK — like writing on a blackboard, raw chalk texture
  { name:'CHALK',     label:'Chalk',     isDark:true,  textRgb:'240,235,228', bg:'#1A1A1A',bg2:'#222222',bg3:'#2A2A2A',surface:'#333333',border:'#404040',teal:'#F0EBE4',tealDim:'#C8C0B8',accent:'#FFFFFF',white:'#F0EBE4',silver:'#B8B0A8',muted:'#787070',gold:'#E8D840' },
  // 25. PETROLEUM — oil slick rainbow on deep black, industrial iridescence
  { name:'PETROL',    label:'Petroleum', isDark:true,  textRgb:'220,240,235', bg:'#020808',bg2:'#040E0E',bg3:'#061414',surface:'#081C1C',border:'#102828',teal:'#00FFD0',tealDim:'#00AA88',accent:'#FF6600',white:'#DCF0EB',silver:'#70B8A8',muted:'#2A6858',gold:'#FF9900' },
  // 26. STORM — lightning, dark clouds, electrical discharge
  { name:'STORM',     label:'Storm',     isDark:true,  textRgb:'235,240,255', bg:'#080C18',bg2:'#101828',bg3:'#182438',surface:'#203048',border:'#304060',teal:'#7EB8FF',tealDim:'#4488CC',accent:'#FFFFFF',white:'#EBF0FF',silver:'#A0B8D8',muted:'#5070A0',gold:'#FFE840' },
  // 27. COPPER — oxidised copper, verdigris patina, aged metal
  { name:'COPPER',    label:'Copper',    isDark:true,  textRgb:'255,245,235', bg:'#0A0800',bg2:'#140E00',bg3:'#1C1400',surface:'#261A00',border:'#402800',teal:'#B87333',tealDim:'#8B5A1A',accent:'#E8A060',white:'#FFF5EB',silver:'#D4956A',muted:'#8A5A30',gold:'#4CAF8A' },
  // 28. MIDNIGHT SUN — Scandinavian midnight sky, orange horizon, deep blue zenith
  { name:'MIDNIGHT_SUN',label:'Midnight Sun',isDark:true,textRgb:'255,245,220', bg:'#010820',bg2:'#020C30',bg3:'#041040',surface:'#061850',border:'#102868',teal:'#FF8C00',tealDim:'#CC6600',accent:'#FFB830',white:'#FFF5DC',silver:'#FFD080',muted:'#886030',gold:'#40A0FF' },
  // 29. BIOHAZARD — radioactive green/yellow, nuclear warning, toxic
  { name:'BIOHAZARD', label:'Biohazard', isDark:true,  textRgb:'230,255,180', bg:'#040800',bg2:'#080E00',bg3:'#0C1400',surface:'#101A00',border:'#1E2C00',teal:'#AAFF00',tealDim:'#77CC00',accent:'#DDFF33',white:'#E6FFB4',silver:'#AADD55',muted:'#5A8800',gold:'#FF6600' },
  // 30. ICE CAVE — frozen blue-white, crystalline, absolute zero
  { name:'ICE_CAVE',  label:'Ice Cave',  isDark:true,  textRgb:'220,245,255', bg:'#010810',bg2:'#021018',bg3:'#031820',surface:'#04202E',border:'#083044',teal:'#A0E8FF',tealDim:'#4AACDD',accent:'#E0F8FF',white:'#DCF5FF',silver:'#88CCEE',muted:'#3A7A9A',gold:'#FFFFA0' },

  // ── 5 FROSTED / LIGHT THEMES (31–35) ─────────────────────────────────────────
  // isDark=false — all text vars are dark so everything stays readable on bright backgrounds.
  // --white = primary text (near-black), --silver = secondary, --muted = tertiary.
  // textRgb drives all var(--text-XX) to dark values via applyTheme().

  // 31. FROST — pure frosted glass, Apple-clean, ice-white with deep blue accent
  { name:'FROST',   label:'Frost',   isDark:false, textRgb:'13,13,13',
    bg:'#F8F9FA', bg2:'#F0F2F5', bg3:'#E8ECF0', surface:'#FFFFFF',
    border:'#D0D8E0', teal:'#0066CC', tealDim:'#004A99', accent:'#0080FF',
    white:'#0D0D0D', silver:'#3A3A3A', muted:'#5A6270', gold:'#CC7700' },

  // 32. CLOUD — warm cream white, editorial and cosy, rich burnt-brown accent
  { name:'CLOUD',   label:'Cloud',   isDark:false, textRgb:'26,18,8',
    bg:'#FBF8F3', bg2:'#F5F0E8', bg3:'#EDE6D8', surface:'#FFFDF8',
    border:'#D8CCBA', teal:'#8B4513', tealDim:'#6B3410', accent:'#C05020',
    white:'#1A1208', silver:'#3D3020', muted:'#5C4A30', gold:'#A86800' },

  // 33. MINT — fresh pale mint, clinical and clean, deep forest-green accent
  { name:'MINT',    label:'Mint',    isDark:false, textRgb:'10,31,20',
    bg:'#F2FAF6', bg2:'#E8F5EE', bg3:'#DCF0E6', surface:'#FFFFFF',
    border:'#B8DEC8', teal:'#006644', tealDim:'#004D33', accent:'#008855',
    white:'#0A1F14', silver:'#2A4A38', muted:'#426858', gold:'#886600' },

  // 34. PEARL — iridescent lavender-white shimmer, deep purple accent
  { name:'PEARL',   label:'Pearl',   isDark:false, textRgb:'18,13,32',
    bg:'#F8F5FC', bg2:'#F2EDF8', bg3:'#EBE4F4', surface:'#FDFBFF',
    border:'#CEC4E0', teal:'#5B2D8E', tealDim:'#431E6B', accent:'#7B3FCF',
    white:'#120D20', silver:'#352850', muted:'#524070', gold:'#9A5C00' },

  // 35. GLACIER — icy blue-white, crisp and cold, deep ocean-blue accent
  { name:'GLACIER', label:'Glacier', isDark:false, textRgb:'6,24,40',
    bg:'#F0F8FF', bg2:'#E6F3FF', bg3:'#D8ECFF', surface:'#FFFFFF',
    border:'#B0CCEA', teal:'#005C8F', tealDim:'#003F66', accent:'#0077BB',
    white:'#061828', silver:'#1E3A52', muted:'#3A5A74', gold:'#AA7700' },
]

export function applyTheme(theme: Theme) {
  const r = document.documentElement

  // Core color vars
  r.style.setProperty('--bg',           theme.bg)
  r.style.setProperty('--bg2',          theme.bg2)
  r.style.setProperty('--bg3',          theme.bg3)
  r.style.setProperty('--surface',      theme.surface)
  r.style.setProperty('--border',       theme.border)
  r.style.setProperty('--teal',         theme.teal)
  r.style.setProperty('--teal-dim',     theme.tealDim)
  r.style.setProperty('--accent',       theme.accent)
  r.style.setProperty('--white',        theme.white)
  r.style.setProperty('--silver',       theme.silver)
  r.style.setProperty('--muted',        theme.muted)
  r.style.setProperty('--gold',         theme.gold)
  r.style.setProperty('--background',   theme.bg)
  r.style.setProperty('--foreground',   theme.white)
  r.style.setProperty('--border-color', theme.border)

  // Text RGB — used by all rgba(var(--text-rgb), opacity) in components
  // This is the key fix: dark themes = '255,255,255', light = actual dark color
  r.style.setProperty('--text-rgb', theme.textRgb)

  // Pre-computed text alphas at common opacities
  r.style.setProperty('--text-90',  `rgba(${theme.textRgb},0.90)`)
  r.style.setProperty('--text-80',  `rgba(${theme.textRgb},0.80)`)
  r.style.setProperty('--text-70',  `rgba(${theme.textRgb},0.70)`)
  r.style.setProperty('--text-60',  `rgba(${theme.textRgb},0.60)`)
  r.style.setProperty('--text-55',  `rgba(${theme.textRgb},0.55)`)
  r.style.setProperty('--text-50',  `rgba(${theme.textRgb},0.50)`)
  r.style.setProperty('--text-45',  `rgba(${theme.textRgb},0.45)`)
  r.style.setProperty('--text-40',  `rgba(${theme.textRgb},0.40)`)
  r.style.setProperty('--text-35',  `rgba(${theme.textRgb},0.35)`)
  r.style.setProperty('--text-30',  `rgba(${theme.textRgb},0.30)`)
  r.style.setProperty('--text-25',  `rgba(${theme.textRgb},0.25)`)
  r.style.setProperty('--text-20',  `rgba(${theme.textRgb},0.20)`)
  r.style.setProperty('--text-15',  `rgba(${theme.textRgb},0.15)`)
  r.style.setProperty('--text-10',  `rgba(${theme.textRgb},0.10)`)
  r.style.setProperty('--text-06',  `rgba(${theme.textRgb},0.06)`)
  r.style.setProperty('--text-04',  `rgba(${theme.textRgb},0.04)`)

  // Derived variables
  // --teal-glow: semi-transparent version of teal for subtle backgrounds
  const tr = parseInt(theme.teal.slice(1,3),16)
  const tg = parseInt(theme.teal.slice(3,5),16)
  const tb = parseInt(theme.teal.slice(5,7),16)
  r.style.setProperty('--teal-glow', `rgba(${tr},${tg},${tb},0.12)`)

  // Light/dark mode attribute for CSS targeting
  r.setAttribute('data-theme-mode', theme.isDark ? 'dark' : 'light')
}

export const THEME_STORAGE_KEY = 'planx_theme'
