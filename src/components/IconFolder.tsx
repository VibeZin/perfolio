'use client'

import * as React from 'react'
import { ArrowUpRightIcon } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { ShinyButton } from './ShinyButton'

export type FolderIcon = {
  src?: string
  node?: React.ReactNode
  background?: string
  label: string
  href: string
}

export type IconFolderProps = {
  index?: string
  title?: string
  icons?: FolderIcon[]
  defaultOpen?: boolean
  className?: string
}

const FOLDER_SPRING = { type: 'spring' as const, stiffness: 360, damping: 24, mass: 0.72 }
const TILE_SPRING = { type: 'spring' as const, stiffness: 520, damping: 16, mass: 0.65 }

const EDITORIAL_THEME = {
  ink: '#171412',
  muted: '#77716e',
  accent: '#ff4829',
  back: 'linear-gradient(180deg, rgba(23, 20, 18, 0.085), rgba(23, 20, 18, 0.03) 65%)',
  backEdge: 'rgba(23, 20, 18, 0.16)',
  front:
    'linear-gradient(162deg, rgba(251, 249, 245, 0.96), rgba(239, 233, 223, 0.86) 62%), rgba(246, 244, 240, 0.9)',
  frontEdge: ['rgba(255, 255, 255, 0.98)', 'rgba(23, 20, 18, 0.16)', 'rgba(23, 20, 18, 0.09)'] as const,
  glow: 'rgba(255, 72, 41, 0.13)',
  tileRing: 'rgba(23, 20, 18, 0.15)',
  tileShadow: 'rgba(23, 20, 18, 0.2)'
}

const pathL = (w: number, h: number, r: number, d: number, tw: number, s: number) =>
  `M0 ${r}A${r} ${r} 0 0 1 ${r} 0L${tw} 0C${tw + s * 0.55} 0 ${tw + s * 0.45} ${d} ${tw + s} ${d}L${w - r} ${d}A${r} ${r} 0 0 1 ${w} ${d + r}L${w} ${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}L${r} ${h}A${r} ${r} 0 0 1 0 ${h - r}Z`

const pathR = (w: number, h: number, r: number, d: number, tw: number, s: number) => {
  const x = w - tw
  return `M0 ${d + r}A${r} ${r} 0 0 1 ${r} ${d}L${x - s} ${d}C${x - s * 0.45} ${d} ${x - s * 0.55} 0 ${x} 0L${w - r} 0A${r} ${r} 0 0 1 ${w} ${r}L${w} ${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}L${r} ${h}A${r} ${r} 0 0 1 0 ${h - r}Z`
}

function useShape(ref: React.RefObject<HTMLDivElement | null>, make: (w: number, h: number) => string) {
  const [d, setD] = React.useState('')
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    let rafId = 0
    const update = () => {
      if (el.offsetWidth > 0 && el.offsetHeight > 0) {
        setD(make(el.offsetWidth, el.offsetHeight))
      }
    }
    const scheduleUpdate = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        update()
      })
    }
    update()
    const ro = new ResizeObserver(scheduleUpdate)
    ro.observe(el)
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      ro.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return d
}

function Tile({ icon, ring, shadow }: { icon: FolderIcon; ring: string; shadow: string }) {
  return (
    <div
      className='grid h-full w-full place-items-center overflow-hidden rounded-[inherit]'
      style={{
        background: icon.src ? undefined : icon.background ?? '#171412',
        boxShadow: `0 12px 26px -10px ${shadow}, 0 0 0 1px ${ring}`
      }}
    >
      {icon.src ? (
        <img src={icon.src} alt='' draggable={false} className='h-full w-full object-cover' />
      ) : (
        icon.node
      )}
    </div>
  )
}

export function IconFolder({
  index = '01',
  title = 'Instruments',
  icons = [],
  defaultOpen = false,
  className = ''
}: IconFolderProps) {
  const t = EDITORIAL_THEME
  const gid = React.useId().replace(/:/g, '')

  const frontRef = React.useRef<HTMLDivElement>(null)
  const backRef = React.useRef<HTMLDivElement>(null)

  const [open, setOpen] = React.useState(defaultOpen)
  const [hovered, setHovered] = React.useState(false)

  React.useEffect(() => setOpen(defaultOpen), [defaultOpen])

  const frontD = useShape(frontRef, (w, h) => pathL(w, h, 22, 22, Math.round(w * 0.42), 42))
  const backD = useShape(backRef, (w, h) => pathR(w, h, 22, 22, Math.round(w * 0.38), 42))

  const n = icons.length
  const closedColsClass = n >= 7 ? 'grid-cols-4' : 'grid-cols-3'
  const openColsClass = n >= 7 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-3'

  const toggle = () => setOpen(prev => !prev)

  return (
    <m.div
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={FOLDER_SPRING}
      className={`relative isolate w-full max-w-[460px] pt-[12px] ${className}`.trim()}
      style={{ willChange: 'transform, opacity' }}
    >
      {/* Warm vermilion ambient aura */}
      <div
        aria-hidden
        className='pointer-events-none absolute top-8 right-[8%] left-[8%] -z-10 bottom-2 rounded-full blur-[22px] transition-opacity duration-300'
        style={{
          background: `radial-gradient(closest-side, ${t.glow}, transparent)`,
          opacity: hovered || open ? 0.95 : 0.55
        }}
      />

      {/* Back folder plate (tab peeks top-right behind the front glass pocket) */}
      <div
        ref={backRef}
        aria-hidden
        className='pointer-events-none absolute inset-x-0 top-0 bottom-[6px]'
        style={{
          background: t.back,
          clipPath: backD ? `path('${backD}')` : undefined
        }}
      >
        <svg className='pointer-events-none absolute inset-0 h-full w-full overflow-visible' aria-hidden='true'>
          <path d={backD} fill='none' stroke={t.backEdge} strokeWidth='1.75' />
        </svg>
      </div>

      {/* Main glass folder body — all icons stay cleanly INSIDE the folder */}
      <m.div
        ref={frontRef}
        role={open ? undefined : 'button'}
        tabIndex={open ? undefined : 0}
        aria-expanded={open}
        aria-label={open ? undefined : `${title} folder (${n} items). Click to open`}
        onClick={open ? undefined : toggle}
        onKeyDown={
          open
            ? undefined
            : e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  toggle()
                }
              }
        }
        onPointerEnter={e => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        whileHover={!open ? { y: -4, scale: 1.015 } : undefined}
        whileTap={!open ? { scale: 0.982, y: 1 } : undefined}
        transition={FOLDER_SPRING}
        className={`relative overflow-hidden backdrop-blur-[18px] backdrop-saturate-150 ${open ? '' : 'cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff4829]'}`}
        style={{
          background: t.front,
          clipPath: frontD ? `path('${frontD}')` : undefined,
          willChange: 'transform',
          boxShadow: '0 22px 48px -24px rgba(23, 20, 18, 0.3)'
        }}
      >
        {/* Crisp glass edge highlight */}
        <svg className='pointer-events-none absolute inset-0 h-full w-full overflow-visible' aria-hidden='true'>
          <defs>
            <linearGradient id={`edge-${gid}`} x1='0' y1='0' x2='0' y2='1'>
              <stop offset='0' stopColor={t.frontEdge[0]} />
              <stop offset='.35' stopColor={t.frontEdge[1]} />
              <stop offset='1' stopColor={t.frontEdge[2]} />
            </linearGradient>
          </defs>
          <path d={frontD} fill='none' stroke={`url(#edge-${gid})`} strokeWidth='1.75' />
        </svg>

        <div className='relative px-5 pt-7 pb-5 sm:px-6 sm:pt-8 sm:pb-6'>
          {/* Folder Header inside top of pocket */}
          <div className='flex items-center justify-between gap-3'>
            <div className='flex items-baseline gap-2.5'>
              <span className='font-ea-mono text-[11px] font-medium text-[#ff4829]'>{index}</span>
              <h3 className='font-ea-display m-0 text-[19px] leading-tight font-bold tracking-[-0.025em] text-[#171412] sm:text-[20px]'>
                {title}
              </h3>
            </div>

            {open ? (
              <ShinyButton
                variant='paper'
                size='sm'
                onClick={() => setOpen(false)}
                label='Close'
              />
            ) : (
              <span className='font-ea-mono inline-flex h-6 items-center rounded-full border border-[#171412]/14 bg-[#fbf9f5]/85 px-2.5 text-[10.5px] tracking-[0.12em] text-[#77716e] uppercase'>
                {String(n).padStart(2, '0')} · Open
              </span>
            )}
          </div>

          {/* Icons neatly housed INSIDE the folder */}
          <AnimatePresence mode='wait' initial={false}>
            {!open ? (
              <m.div
                key='closed-well'
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={FOLDER_SPRING}
                className='mt-4 rounded-2xl border border-[#171412]/10 bg-[#efe9df]/55 p-3.5 shadow-[inset_0_1px_4px_rgba(23,20,18,0.06)]'
              >
                <div className={`grid ${closedColsClass} place-items-center gap-3`}>
                  {icons.map((icon, i) => (
                    <m.div
                      key={icon.label}
                      animate={
                        hovered
                          ? { y: -2, scale: 1.06, rotate: (i % 2 === 0 ? -1 : 1) * 2 }
                          : { y: 0, scale: 1, rotate: 0 }
                      }
                      transition={{ ...TILE_SPRING, delay: hovered ? i * 0.02 : 0 }}
                      className='h-12 w-12 rounded-[14px] sm:h-[52px] sm:w-[52px]'
                      style={{ willChange: 'transform' }}
                    >
                      <Tile icon={icon} ring={t.tileRing} shadow={t.tileShadow} />
                    </m.div>
                  ))}
                </div>
              </m.div>
            ) : (
              <m.div
                key='open-well'
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                transition={FOLDER_SPRING}
                className='mt-4 rounded-2xl border border-[#171412]/10 bg-[#fbf9f5]/80 p-3.5 shadow-[inset_0_1px_4px_rgba(23,20,18,0.05)]'
              >
                <div className={`grid ${openColsClass} gap-2.5`}>
                  {icons.map((icon, idx) => (
                    <m.a
                      key={icon.label}
                      href={icon.href}
                      target='_blank'
                      rel='noopener noreferrer'
                      initial={{ opacity: 0, y: 10, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ ...TILE_SPRING, delay: idx * 0.028 }}
                      whileHover={{ y: -4, scale: 1.05 }}
                      whileTap={{ scale: 0.92, y: 1 }}
                      style={{ willChange: 'transform, opacity' }}
                      className='group flex flex-col items-center gap-2 rounded-xl border border-[#171412]/10 bg-[#f6f4f0]/75 px-2 py-3 text-center transition-colors duration-200 hover:border-[#ff4829]/45 hover:bg-[#fbf9f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4829]'
                    >
                      <div className='h-12 w-12 rounded-[14px] transition-transform duration-200 group-hover:scale-105'>
                        <Tile icon={icon} ring={t.tileRing} shadow={t.tileShadow} />
                      </div>
                      <span className='inline-flex items-center justify-center gap-0.5 text-[11.5px] leading-tight font-semibold text-[#171412] transition-colors group-hover:text-[#ff4829]'>
                        <span>{icon.label}</span>
                        <ArrowUpRightIcon
                          className='h-3 w-3 shrink-0 opacity-45 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100'
                          strokeWidth={2}
                          aria-hidden
                        />
                      </span>
                    </m.a>
                  ))}
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </m.div>
    </m.div>
  )
}

export default IconFolder
