'use client'

import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore
} from 'react'
import { createPortal } from 'react-dom'
import type { PointerEvent as ReactPointerEvent, ReactNode, SVGProps } from 'react'
import {
  animate,
  AnimatePresence,
  domAnimation,
  LazyMotion,
  m,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform
} from 'motion/react'
import type { MotionStyle, MotionValue, Transition } from 'motion/react'
import { ArrowRightIcon, ArrowUpRightIcon, ChevronLeftIcon, ChevronRightIcon, XIcon } from 'lucide-react'
import { ShinyButton } from './ShinyButton'

const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ')

/* ------------------------------ Props ------------------------------ */

export interface EditorialNavItem {
  label: string
  href: string
  active?: boolean
}

export interface EditorialVolume {
  label: string
  title: string
  coverLines: string[]
  topics: string[]
  art: 'sunrise' | 'lamp' | 'path' | 'days'
  colors: { cover: string; type: string; spine: string }
  chapter: string
  chapterTitle: string
  text: string
}

export interface EditorialDispatch {
  eyebrow: string
  greeting: string
  stamp: string
  postmark: string
  seal: string
  sealing: string
  signatureSrc?: string
  messages: string[]
  counter: string
}

export interface EditorialSocialLink {
  label: string
  href: string
}

export interface EditorialHeroAction {
  label: string
  href: string
}

export interface EditorialMotion {
  delays: {
    nav: number
    first: number
    last: number
    portrait: number
    book: number
    pad: number
    intro: number
    socials: number
  }
  letterStagger: number
  depth: { portrait: number; first: number; last: number }
  letter: {
    perCharacter: number
    pauseAfterPunctuation: number
    beforeSeal: number
    press: number
    sealHold: number
  }
  bookTilt: number
  bookOpen: number
  bookCycle: number
  spotlight: { radius: number; readyAfter: number }
  cursor: { dot: number; ring: number; disc: number; readLabel: string }
}

export interface EditorialSplash {
  drawAt: number
  drawDuration: number
  floodAt: number
  floodDuration: number
  openAt: number
  openDuration: number
  fontTimeout: number
}

type Overrides<T> = { [K in keyof T]?: T[K] extends object ? Partial<T[K]> : T[K] }

export interface EditorialHeroProps {
  brand?: { name: string; href: string; logoSrc?: string }
  navLinks?: { left: EditorialNavItem[]; right: EditorialNavItem[] }
  navCta?: { label: string; href: string }
  navStatus?: { label: string; detail: string }
  name?: { first: string; last: string }
  intro?: {
    roles: string[]
    headline: string[]
    description: string
    actions?: EditorialHeroAction[]
  }
  portrait?: { src: string; alt: string; width: number; height: number }
  books?: EditorialVolume[]
  bookCard?: { href: string; open: string; close: string; folio: string }
  letter?: EditorialDispatch
  socialLinks?: EditorialSocialLink[]
  motion?: Overrides<EditorialMotion>
  splash?: Partial<EditorialSplash>
  reducedMotion?: boolean
  className?: string
}

/* ----------------------------- Defaults ----------------------------- */

const EASE = [0.16, 1, 0.3, 1] as const

const DEFAULT_MOTION: EditorialMotion = {
  delays: { nav: 0, first: 0.1, last: 0.25, portrait: 0.4, book: 0.6, pad: 0.7, intro: 0.8, socials: 1.15 },
  letterStagger: 0.055,
  depth: { portrait: 14, first: 6, last: 9 },
  letter: { perCharacter: 0.075, pauseAfterPunctuation: 0.36, beforeSeal: 1.4, press: 0.8, sealHold: 4.8 },
  bookTilt: 14,
  bookOpen: 34,
  bookCycle: 3.4,
  spotlight: { radius: 145, readyAfter: 2.1 },
  cursor: { dot: 10, ring: 44, disc: 72, readLabel: 'Click' }
}

const DEFAULT_SPLASH: EditorialSplash = {
  drawAt: 0.1,
  drawDuration: 0.75,
  floodAt: 0.7,
  floodDuration: 0.65,
  openAt: 1.4,
  openDuration: 0.85,
  fontTimeout: 1.2
}

const MEDIA = {
  finePointer: '(hover: hover) and (pointer: fine)',
  composition: '(min-width: 1024px) and (min-aspect-ratio: 5/4)',
  reducedMotion: '(prefers-reduced-motion: reduce)'
}

interface HeroContextValue {
  BRAND: { name: string; href: string; logoSrc?: string }
  NAV_LINKS: { left: EditorialNavItem[]; right: EditorialNavItem[] }
  NAV_CTA: { label: string; href: string } | undefined
  NAV_STATUS: { label: string; detail: string }
  NAME: { first: string; last: string }
  INTRO: {
    roles: string[]
    headline: string[]
    description: string
    actions?: EditorialHeroAction[]
  }
  IMAGES: { portrait: { src: string; alt: string; width: number; height: number } | undefined }
  BOOKS: EditorialVolume[]
  BOOK_CARD: { href: string; open: string; close: string; folio: string }
  LETTER: EditorialDispatch
  SOCIAL_LINKS: EditorialSocialLink[]
  MOTION: EditorialMotion
  SPLASH: EditorialSplash
  REDUCED: boolean | undefined
}

const EMPTY_LETTER: EditorialDispatch = {
  eyebrow: '',
  greeting: '',
  stamp: '',
  postmark: '',
  seal: '',
  sealing: '',
  signatureSrc: undefined,
  messages: [],
  counter: ''
}

const HeroContext = createContext<HeroContextValue | null>(null)

const useHeroContext = () => {
  const value = useContext(HeroContext)
  if (!value) throw new Error('Hero parts must render inside <EditorialHero>')
  return value
}

const useReduce = () => {
  const { REDUCED } = useHeroContext()
  const system = useReducedMotion()
  return REDUCED ?? system
}

/* ----------------------------- Parts ----------------------------- */

const IntroContext = createContext(true)
const useIntroStarted = () => useContext(IntroContext)

const OnScreenContext = createContext(true)
const useHeroOnScreen = () => useContext(OnScreenContext)

const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query]
  )

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
}

const reveal = (reduceMotion: boolean | null, delay: number, duration = 1): Transition => {
  return reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE }
}

const AuthorInkFilters = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg width='0' height='0' aria-hidden focusable='false' className='absolute' {...props}>
      <filter id='ea-ink-duotone' colorInterpolationFilters='sRGB'>
        <feColorMatrix
          type='matrix'
          values='0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0'
        />
        <feComponentTransfer>
          <feFuncR type='table' tableValues='0.090 0.25 1 0.965' />
          <feFuncG type='table' tableValues='0.078 0.215 0.282 0.957' />
          <feFuncB type='table' tableValues='0.071 0.195 0.161 0.941' />
        </feComponentTransfer>
      </filter>

      <filter id='ea-ink-outline'>
        <feMorphology in='SourceAlpha' operator='erode' radius='2' result='inside' />
        <feComposite in='SourceGraphic' in2='inside' operator='out' />
      </filter>

      <filter id='ea-portrait-rim' x='-8%' y='-6%' width='116%' height='112%' colorInterpolationFilters='sRGB'>
        <feGaussianBlur in='SourceAlpha' stdDeviation='12' result='shadowBlur' />
        <feOffset in='shadowBlur' dx='0' dy='14' result='shadowOffset' />
        <feFlood floodColor='#171412' floodOpacity='0.16' result='shadowColor' />
        <feComposite in='shadowColor' in2='shadowOffset' operator='in' result='dropShadow' />

        <feMorphology in='SourceAlpha' operator='dilate' radius='2.2' result='outerDilate' />
        <feComposite in='outerDilate' in2='SourceAlpha' operator='out' result='outerRing' />
        <feGaussianBlur in='outerRing' stdDeviation='0.75' result='outerSoft' />
        <feFlood floodColor='#ff4829' floodOpacity='0.28' result='accentColor' />
        <feComposite in='accentColor' in2='outerSoft' operator='in' result='vermilionRim' />

        <feMorphology in='SourceAlpha' operator='dilate' radius='1.4' result='innerDilate' />
        <feComposite in='innerDilate' in2='SourceAlpha' operator='out' result='innerRing' />
        <feGaussianBlur in='innerRing' stdDeviation='0.35' result='innerSoft' />
        <feFlood floodColor='#f6f4f0' floodOpacity='0.94' result='creamColor' />
        <feComposite in='creamColor' in2='innerSoft' operator='in' result='creamRim' />

        <feMerge>
          <feMergeNode in='dropShadow' />
          <feMergeNode in='vermilionRim' />
          <feMergeNode in='creamRim' />
          <feMergeNode in='SourceGraphic' />
        </feMerge>
      </filter>
    </svg>
  )
}

const AuthorCoverDays = (props: SVGProps<SVGSVGElement>) => {
  const days = Array.from({ length: 20 }, (_, index) => ({
    x: 20 + (index % 5) * 15,
    y: 84 + Math.floor(index / 5) * 11,
    marked: index === 12
  }))

  return (
    <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
      <rect width='100' height='139' fill='#d3e6f1' />
      {days.map(day => (
        <circle
          key={`${day.x}-${day.y}`}
          cx={day.x}
          cy={day.y}
          r={day.marked ? 5 : 3.4}
          fill={day.marked ? '#ff9f80' : '#a3c8de'}
        />
      ))}
    </svg>
  )
}

const AuthorCoverLamp = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
      <rect width='100' height='139' fill='#d3e3d2' />
      <circle cx='70' cy='86' r='30' fill='#e6efdf' />
      <circle cx='70' cy='86' r='14' fill='#f6efd9' />
      <rect x='12' y='112' width='56' height='10' rx='1.5' fill='#8fb59a' />
      <rect x='18' y='102' width='46' height='10' rx='1.5' fill='#a9c8b1' />
      <rect x='14' y='92' width='40' height='10' rx='1.5' fill='#f2e9d6' />
      <rect x='0' y='122' width='100' height='17' fill='#bcd4bd' />
    </svg>
  )
}

const AuthorCoverPath = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
      <rect width='100' height='139' fill='#e2daf0' />
      <circle cx='84' cy='30' r='7' fill='#f6f1fb' />
      <path
        d='M92 139c-10-14-34-14-30-28s24-12 14-26-46-6-50-18'
        fill='none'
        stroke='#b4a6d8'
        strokeWidth='8'
        strokeLinecap='round'
      />
      <g fill='#f6f1fb'>
        <circle cx='79' cy='128' r='1.6' />
        <circle cx='65' cy='116' r='1.6' />
        <circle cx='73' cy='100' r='1.6' />
        <circle cx='60' cy='88' r='1.6' />
        <circle cx='42' cy='82' r='1.6' />
      </g>
    </svg>
  )
}

const AuthorCoverSunrise = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 100 139' preserveAspectRatio='xMidYMid slice' aria-hidden {...props}>
      <rect width='100' height='139' fill='#f8dccb' />
      <circle cx='50' cy='96' r='38' fill='#fbe7da' />
      <path d='M20 96a30 30 0 0 1 60 0Z' fill='#ff9f80' />
      <rect y='96' width='100' height='43' fill='#f3c7ae' />
      <rect x='14' y='104' width='72' height='2.4' rx='1.2' fill='#eab295' />
      <rect x='24' y='112' width='52' height='2.4' rx='1.2' fill='#eab295' />
      <rect x='34' y='120' width='32' height='2.4' rx='1.2' fill='#eab295' />
    </svg>
  )
}

export type InkButtonProps = {
  label: string
  icon?: 'right' | 'up-right'
  href?: string
  disabled?: boolean
  onClick?: () => void
  className?: string
  type?: 'button' | 'submit'
  compact?: boolean
}

export const InkButton = ({
  label,
  icon = 'right',
  href,
  disabled = false,
  onClick,
  className,
  type = 'button',
  compact = false
}: InkButtonProps) => {
  const Arrow = icon === 'up-right' ? ArrowUpRightIcon : ArrowRightIcon
  const classes = cn('ea-cta', compact && 'ea-cta-compact', icon === 'up-right' && 'ea-cta-diagonal', className)

  return (
    <ShinyButton
      variant='ink'
      size={compact ? 'cta-compact' : 'cta'}
      href={href}
      type={type}
      disabled={disabled}
      onClick={onClick}
      ariaLabel={label}
      className={classes}
    >
      <span className='ea-cta-label'>{label}</span>
      <span aria-hidden className='ea-cta-mark'>
        <Arrow className='ea-cta-arrow ea-cta-arrow-out' strokeWidth={2} />
        <Arrow className='ea-cta-arrow ea-cta-arrow-in' strokeWidth={2} />
      </span>
    </ShinyButton>
  )
}

type MaskedWordProps = {
  text: string
  delay: number
  from: 'below' | 'above'
  reverse?: boolean
  magnetX?: MotionValue<number>
}

const LETTER_SPRING_BASE = { stiffness: 225, damping: 11.5, mass: 0.42 }

type MagneticLetterProps = {
  letter: string
  index: number
  marginRight?: string
  magnetX: MotionValue<number>
  children: ReactNode
}

const MagneticLetter = ({ marginRight, magnetX, index, children }: MagneticLetterProps) => {
  const springConfig = useMemo(
    () => ({
      stiffness: Math.max(135, LETTER_SPRING_BASE.stiffness - index * 16),
      damping: LETTER_SPRING_BASE.damping + index * 0.75,
      mass: LETTER_SPRING_BASE.mass + index * 0.045,
    }),
    [index]
  )
  const spring = useSpring(magnetX, springConfig)
  const reach = 1.18 - index * 0.16
  const x = useTransform(spring, value => value * reach)
  const y = useTransform(spring, value => Math.abs(value) * -0.13 * (index % 2 === 0 ? 1 : 0.65))
  const rotate = useTransform(spring, value => value * 0.085 * (1.1 - index * 0.14))

  return (
    <m.span
      className='ea-letter-mask inline-block'
      style={{
        ...(marginRight ? { marginRight } : undefined),
        x,
        y,
        rotate,
        willChange: 'transform',
      }}
    >
      {children}
    </m.span>
  )
}

type MagneticInkWordProps = {
  text: string
  magnetX: MotionValue<number>
}

const MagneticInkWord = ({ text, magnetX }: MagneticInkWordProps) => {
  const [kerning, setKerning] = useState<number[]>([])
  const wordRef = useRef<HTMLSpanElement>(null)
  const letters = [...text]

  useEffect(() => {
    let active = true
    document.fonts.ready.then(() => {
      if (active && wordRef.current) setKerning(measureKerning(wordRef.current, text))
    })
    return () => {
      active = false
    }
  }, [text])

  return (
    <span ref={wordRef} aria-hidden className='inline-block whitespace-nowrap'>
      {letters.map((letter, index) => (
        <MagneticLetter
          key={`${letter}-${index}`}
          letter={letter}
          index={index}
          marginRight={kerning[index] ? `${kerning[index]}em` : undefined}
          magnetX={magnetX}
        >
          <span className='inline-block'>{letter}</span>
        </MagneticLetter>
      ))}
    </span>
  )
}

const measureKerning = (element: HTMLElement, text: string) => {
  const context = document.createElement('canvas').getContext('2d')
  if (!context) return []

  const style = getComputedStyle(element)
  const shown = style.textTransform === 'uppercase' ? text.toUpperCase() : text
  context.font = `${style.fontWeight} 100px ${style.fontFamily}`

  const width = (value: string) => context.measureText(value).width

  return [...shown].map((letter, index) => {
    const next = shown[index + 1]
    return next ? (width(letter + next) - width(letter) - width(next)) / 100 : 0
  })
}

const MaskedWord = ({ text, delay, from, reverse = false, magnetX }: MaskedWordProps) => {
  const { MOTION } = useHeroContext()
  const [kerning, setKerning] = useState<number[]>([])
  const wordRef = useRef<HTMLSpanElement>(null)
  const reduceMotion = useReduce()
  const started = useIntroStarted()

  const letters = [...text]
  const offset = from === 'below' ? '105%' : '-105%'

  useEffect(() => {
    let active = true
    document.fonts.ready.then(() => {
      if (active && wordRef.current) setKerning(measureKerning(wordRef.current, text))
    })
    return () => {
      active = false
    }
  }, [text])

  return (
    <span ref={wordRef} aria-hidden className='inline-block whitespace-nowrap'>
      {letters.map((letter, index) => {
        const order = reverse ? letters.length - 1 - index : index
        const marginRight = kerning[index] ? `${kerning[index]}em` : undefined
        const inner = (
          <m.span
            className='inline-block'
            initial={{ transform: `translateY(${offset})` }}
            animate={started ? { transform: 'translateY(0%)' } : undefined}
            transition={reveal(reduceMotion, delay + order * MOTION.letterStagger, 1.05)}
          >
            {letter}
          </m.span>
        )

        if (magnetX) {
          return (
            <MagneticLetter key={`${letter}-${index}`} letter={letter} index={index} marginRight={marginRight} magnetX={magnetX}>
              {inner}
            </MagneticLetter>
          )
        }

        return (
          <span
            key={`${letter}-${index}`}
            className='ea-letter-mask inline-block'
            style={marginRight ? { marginRight } : undefined}
          >
            {inner}
          </span>
        )
      })}
    </span>
  )
}


const SWEEP_EASE = [0.76, 0, 0.24, 1] as const
const FLOOD = { fromRadius: 70, toRadius: 760 }

type InkSplashProps = { onOpen: () => void }

const InkSplash = ({ onOpen }: InkSplashProps) => {
  const { INTRO, NAME, SPLASH } = useHeroContext()
  const [tracing, setTracing] = useState(false)
  const [done, setDone] = useState(false)
  const openedRef = useRef(false)

  const clipId = useId()
  const hole = useMotionValue(0)
  const holeEdge = useTransform(hole, value => value - 1)
  const maskImage = useMotionTemplate`radial-gradient(circle ${hole}px at 50% 50%, transparent ${holeEdge}px, #000 ${hole}px)`
  const wipeId = useId()

  const open = useCallback(() => {
    if (openedRef.current) return
    openedRef.current = true
    onOpen()

    const radius = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 24
    animate(hole, radius, { duration: SPLASH.openDuration, ease: SWEEP_EASE }).then(() => setDone(true))
  }, [hole, onOpen, SPLASH.openDuration])

  useEffect(() => {
    let active = true
    const timeout = new Promise(resolve => window.setTimeout(resolve, SPLASH.fontTimeout * 1000))

    Promise.race([document.fonts.ready, timeout]).then(() => {
      if (active) setTracing(true)
    })

    return () => {
      active = false
    }
  }, [SPLASH.fontTimeout])

  useEffect(() => {
    if (!tracing) return
    const timer = window.setTimeout(open, SPLASH.openAt * 1000)
    return () => window.clearTimeout(timer)
  }, [tracing, open, SPLASH.openAt])

  useEffect(() => {
    if (done) return
    const root = document.documentElement
    const previous = root.style.overflow

    root.style.overflow = 'hidden'
    window.addEventListener('keydown', open)

    return () => {
      root.style.overflow = previous
      window.removeEventListener('keydown', open)
    }
  }, [done, open])

  if (done) return null

  return (
    <m.div
      aria-hidden
      className='ea-splash bg-ea-ink fixed top-0 left-0 z-50 flex h-svh w-full flex-col'
      style={{ maskImage, WebkitMaskImage: maskImage }}
      onPointerDown={open}
    >
      <div className='ea-wrap flex h-19 shrink-0 items-center'>
        <m.p
          className='text-ea-page/70 flex gap-[0.6em] text-[11px] font-medium tracking-[0.2em] uppercase'
          initial={{ opacity: 0 }}
          animate={tracing ? { opacity: 1 } : undefined}
          transition={{ delay: 0.2, duration: 0.8 }}
        >
          {INTRO.roles.map((role, index) => (
            <Fragment key={role}>
              {index > 0 && <span className='text-ea-accent'>/</span>}
              <span>{role}</span>
            </Fragment>
          ))}
        </m.p>
      </div>

      <div className='pointer-events-none absolute inset-0 flex items-center justify-center'>
        <svg viewBox='0 23 1000 414' className='ea-splash-name font-ea-display font-black'>
          <defs>
            <clipPath id={wipeId}>
              <m.rect
                x={0}
                y={0}
                width={1000}
                height={440}
                style={{ originX: 0 }}
                initial={{ scaleX: 0 }}
                animate={tracing ? { scaleX: 1 } : undefined}
                transition={{ delay: SPLASH.drawAt, duration: SPLASH.drawDuration, ease: EASE }}
              />
            </clipPath>
            <clipPath id={clipId}>
              <m.circle
                cx={0}
                cy={230}
                r={FLOOD.fromRadius}
                initial={{ x: -260, scale: 1 }}
                animate={tracing ? { x: 500, scale: FLOOD.toRadius / FLOOD.fromRadius } : undefined}
                transition={{ delay: SPLASH.floodAt, duration: SPLASH.floodDuration, ease: SWEEP_EASE }}
              />
            </clipPath>
          </defs>

          <g clipPath={`url(#${wipeId})`} filter='url(#ea-ink-outline)' textAnchor='middle'>
            <text x={500} y={248} fontSize={212} letterSpacing='0.02em' fill='var(--color-ea-accent)'>
              {NAME.first.toUpperCase()}
            </text>
            <text x={500} y={424} fontSize={204} letterSpacing='0.02em' fill='var(--color-ea-page)'>
              {NAME.last.toUpperCase()}
            </text>
          </g>

          <g clipPath={`url(#${clipId})`} textAnchor='middle'>
            <text x={500} y={248} fontSize={212} letterSpacing='0.02em' fill='var(--color-ea-accent)'>
              {NAME.first.toUpperCase()}
            </text>
            <text x={500} y={424} fontSize={204} letterSpacing='0.02em' fill='var(--color-ea-page)'>
              {NAME.last.toUpperCase()}
            </text>
          </g>
        </svg>
      </div>
    </m.div>
  )
}

type NavLinkProps = { label: string; href: string; active?: boolean; step: number }

const NavLink = ({ label, href, active = false, step }: NavLinkProps) => {
  const { MOTION } = useHeroContext()
  const reduceMotion = useReduce()
  const started = useIntroStarted()

  return (
    <m.li
      initial={{ opacity: 0, transform: 'translateY(8px)' }}
      animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
      transition={reveal(reduceMotion, MOTION.delays.nav + 0.15 + step * 0.08, 0.8)}
      className='shrink-0 whitespace-nowrap'
    >
      <m.a
        href={href}
        aria-current={active ? 'page' : undefined}
        whileHover={reduceMotion ? undefined : { y: -1.5 }}
        whileTap={reduceMotion ? undefined : { scale: 0.93, y: 1 }}
        transition={{ type: 'spring', stiffness: 520, damping: 18, mass: 0.6 }}
        className={cn(
          'ea-nav-link inline-flex min-h-10 items-center gap-2 font-medium uppercase whitespace-nowrap shrink-0',
          active ? 'text-ea-accent' : 'text-ea-ink'
        )}
      >
        <span className='ea-roll'>
          <span>{label}</span>
          <span aria-hidden>{label}</span>
        </span>
      </m.a>
    </m.li>
  )
}

const HeroNavbar = () => {
  const { BRAND, MOTION, NAV_CTA, NAV_LINKS, NAV_STATUS } = useHeroContext()
  const reduceMotion = useReduce()
  const started = useIntroStarted()

  const { left, right } = NAV_LINKS

  return (
    <header className='ea-wrap'>
      <nav aria-label='Main' className='ea-nav'>
        <m.a
          href={BRAND.href}
          aria-label={BRAND.name}
          whileHover={reduceMotion ? undefined : { scale: 1.06, rotate: -1.2 }}
          whileTap={reduceMotion ? undefined : { scale: 0.92, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 17, mass: 0.65 }}
          className={cn(
            'ea-nav-logo overflow-y-clip whitespace-nowrap shrink-0',
            !BRAND.logoSrc && 'font-ea-display text-ea-accent leading-none font-black tracking-[-0.045em] uppercase'
          )}
        >
          <m.span
            className='block py-0.5'
            initial={{ transform: 'translateY(105%)' }}
            animate={started ? { transform: 'translateY(0%)' } : undefined}
            transition={reveal(reduceMotion, MOTION.delays.nav, 0.9)}
          >
            {BRAND.logoSrc ? (
              <img
                src={BRAND.logoSrc}
                alt={BRAND.name}
                width={517}
                height={385}
                decoding='async'
                className='ea-nav-logo-img'
              />
            ) : (
              BRAND.name
            )}
          </m.span>
        </m.a>

        {(NAV_STATUS.label || NAV_STATUS.detail) && (
          <m.p
            className='ea-nav-status'
            initial={{ opacity: 0 }}
            animate={started ? { opacity: 1 } : undefined}
            transition={reveal(reduceMotion, MOTION.delays.nav + 0.5, 0.8)}
          >
            <span className='text-ea-muted'>{NAV_STATUS.label}</span>
            <span aria-hidden className='text-ea-accent'>
              ·
            </span>
            <span className='text-ea-ink'>{NAV_STATUS.detail}</span>
          </m.p>
        )}

        <ul className='ea-nav-left'>
          {left.map((link, index) => (
            <NavLink key={link.label} {...link} step={left.length - 1 - index} />
          ))}
        </ul>

        <ul className='ea-nav-right'>
          {right.map((link, index) => (
            <NavLink key={link.label} {...link} step={index} />
          ))}
        </ul>

        <m.div
          className='ea-nav-cta'
          initial={{ opacity: 0, transform: 'translateY(8px)' }}
          animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
          transition={reveal(reduceMotion, MOTION.delays.nav + 0.15 + right.length * 0.08, 0.8)}
        >
          {NAV_CTA && <InkButton label={NAV_CTA.label} href={NAV_CTA.href} icon='up-right' />}
        </m.div>
      </nav>
    </header>
  )
}

const WRITTEN = {
  hidden: { opacity: 0, transform: 'translateY(0.45em)', clipPath: 'inset(0% 0% 100% 0%)' },
  shown: { opacity: 1, transform: 'translateY(0em)', clipPath: 'inset(-20% -5% -35% -5%)' }
}

const AuthorIntro = () => {
  const { INTRO, MOTION } = useHeroContext()
  const reduceMotion = useReduce()
  const started = useIntroStarted()

  const start = MOTION.delays.intro

  return (
    <div className='ea-intro flex flex-col items-start text-left'>
      <m.p
        className='ea-intro-roles text-ea-ink font-semibold cursor-default'
        initial={WRITTEN.hidden}
        animate={started ? WRITTEN.shown : undefined}
        whileHover={reduceMotion ? undefined : { x: 3 }}
        transition={{
          ...reveal(reduceMotion, start, 0.9),
          x: { type: 'spring', stiffness: 460, damping: 20 }
        }}
        style={{ willChange: 'transform, opacity' }}
      >
        {INTRO.roles.map((role, index) => (
          <Fragment key={role}>
            {index > 0 && (
              <span aria-hidden className='text-ea-accent'>
                /
              </span>
            )}
            <span>{role}</span>
          </Fragment>
        ))}
      </m.p>

      {INTRO.headline.length > 0 && (
        <p className='ea-intro-headline text-ea-ink font-medium'>
          {INTRO.headline.map((line, index) => (
            <m.span
              key={line}
              className='block'
              initial={WRITTEN.hidden}
              animate={started ? WRITTEN.shown : undefined}
              transition={reveal(reduceMotion, start + 0.1 + index * 0.09, 1)}
            >
              {line}
            </m.span>
          ))}
        </p>
      )}

      <m.hr
        className='ea-intro-rule bg-ea-accent origin-left border-0'
        initial={{ transform: 'scaleX(0)' }}
        animate={started ? { transform: 'scaleX(1)' } : undefined}
        transition={reveal(reduceMotion, start + 0.45, 0.9)}
      />

      {INTRO.description && (
        <m.p
          className='ea-intro-description text-ea-muted font-light'
          initial={{ opacity: 0, transform: 'translateY(10px)' }}
          animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
          transition={reveal(reduceMotion, start + 0.55, 0.9)}
        >
          {INTRO.description}
        </m.p>
      )}

      {INTRO.actions && INTRO.actions.length > 0 && (
        <m.div
          className='ea-intro-actions flex w-full flex-wrap items-center justify-start gap-2.5'
          initial={{ opacity: 0, y: 14, scale: 0.97 }}
          animate={started ? { opacity: 1, y: 0, scale: 1 } : undefined}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { type: 'spring', stiffness: 360, damping: 22, mass: 0.7, delay: start + 0.52 }
          }
          style={{ willChange: 'transform, opacity' }}
        >
          {INTRO.actions.map((action, index) =>
            index === 0 ? (
              <InkButton key={action.label} compact label={action.label} href={action.href} icon='up-right' />
            ) : (
              <ShinyButton
                key={action.label}
                variant='paper'
                size='compact'
                href={action.href}
                ariaLabel={action.label}
              >
                <span>{action.label}</span>
                <ArrowUpRightIcon className='h-3 w-3' strokeWidth={2} aria-hidden />
              </ShinyButton>
            )
          )}
        </m.div>
      )}
    </div>
  )
}

const SocialLinks = () => {
  const { MOTION, SOCIAL_LINKS } = useHeroContext()
  const reduceMotion = useReduce()
  const started = useIntroStarted()

  const enter = (step: number) => reveal(reduceMotion, MOTION.delays.socials + step * 0.07, 0.8)

  return (
    <ul
      aria-label='Social links'
      className='ea-socials text-ea-ink flex flex-wrap items-center gap-2.5 text-[14px] lg:gap-2 lg:text-[13px]'
    >
      {SOCIAL_LINKS.map((link, index) => {
        const isMail = link.href.startsWith('mailto:')
        return (
          <Fragment key={link.label}>
            {index > 0 && (
              <m.li
                aria-hidden
                className='text-ea-accent'
                initial={{ opacity: 0 }}
                animate={started ? { opacity: 1 } : undefined}
                transition={enter(index * 2 - 1)}
              >
                /
              </m.li>
            )}
            <m.li
              initial={{ opacity: 0, transform: 'translateY(8px)' }}
              animate={started ? { opacity: 1, transform: 'translateY(0px)' } : undefined}
              transition={enter(index * 2)}
            >
              <a
                href={link.href}
                target={isMail ? undefined : '_blank'}
                rel={isMail ? undefined : 'noreferrer'}
                className='ea-link inline-flex min-h-10 items-center whitespace-nowrap'
              >
                {link.label}
              </a>
            </m.li>
          </Fragment>
        )
      })}
    </ul>
  )
}

type Stage = 'typing' | 'pressing' | 'sealing' | 'sent'

const formatRealDate = (date: Date, withYear = false) =>
  date.toLocaleDateString(
    'en-US',
    withYear ? { month: 'short', day: 'numeric', year: 'numeric' } : { month: 'short', day: 'numeric' }
  )

const useRealDate = () => {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const sync = () => setNow(new Date())
    const interval = window.setInterval(sync, 30_000)
    document.addEventListener('visibilitychange', sync)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  return now
}

const pad = (value: number) => String(value).padStart(2, '0')

type EnvelopeProps = { date: string }

const Envelope = ({ date }: EnvelopeProps) => {
  const { BRAND, LETTER } = useHeroContext()
  const reduceMotion = useReduce()
  const signatureSrc = LETTER.signatureSrc ?? BRAND.logoSrc

  const timing = (delay: number, duration: number) =>
    reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE }

  return (
    <span aria-hidden className='ea-envelope'>
      <m.span
        className='ea-envelope-letter'
        initial={{ transform: 'translateY(-78%)' }}
        animate={{ transform: 'translateY(6%)' }}
        transition={timing(0.2, 1.05)}
      />
      <span className='ea-envelope-side ea-envelope-left' />
      <span className='ea-envelope-side ea-envelope-right' />
      <span className='ea-envelope-bottom' />
      <m.span
        className='ea-envelope-flap'
        initial={{ transform: 'rotateX(180deg)', opacity: 0 }}
        animate={{ transform: 'rotateX(0deg)', opacity: 1 }}
        transition={timing(1.2, 0.95)}
      >
        <span className='ea-envelope-flap-shape' />
      </m.span>
      <m.span
        className='ea-wax-seal font-ea-display'
        initial={{ transform: 'scale(2.2)', opacity: 0 }}
        animate={{ transform: 'scale(1)', opacity: 1 }}
        transition={timing(2.25, 0.55)}
      >
        {LETTER.seal}
      </m.span>
      {signatureSrc && (
        <m.span
          className='ea-envelope-signature'
          initial={
            reduceMotion
              ? { opacity: 0.9, transform: 'rotate(-5deg)' }
              : { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.25, transform: 'rotate(-5deg) scale(0.96)' }
          }
          animate={{ clipPath: 'inset(-6% -6% -6% -6%)', opacity: 0.92, transform: 'rotate(-5deg) scale(1)' }}
          transition={timing(2.45, 0.7)}
        >
          <img src={signatureSrc} alt='' width={517} height={385} draggable={false} />
        </m.span>
      )}
      <m.span
        className='ea-postmark'
        initial={{ transform: 'scale(1.7) rotate(-34deg)', opacity: 0 }}
        animate={{ transform: 'scale(1) rotate(-12deg)', opacity: 1 }}
        transition={timing(2.75, 0.55)}
      >
        <span>{LETTER.postmark}</span>
        <span className='ea-postmark-date'>{date}</span>
      </m.span>
    </span>
  )
}

const TomorrowLetter = () => {
  const { BRAND, LETTER, MOTION } = useHeroContext()
  const now = useRealDate()
  const [typed, setTyped] = useState(0)
  const [stage, setStage] = useState<Stage>('typing')
  const waitedRef = useRef({ step: '', ms: 0 })

  const reduceMotion = useReduce()
  const started = useIntroStarted()
  const onScreen = useHeroOnScreen()

  const timing = MOTION.letter
  const message = LETTER.messages[0]
  const signatureSrc = LETTER.signatureSrc ?? BRAND.logoSrc
  const shown = reduceMotion ? message : message.slice(0, typed)
  const finished = shown.length === message.length
  const swap = reduceMotion ? { duration: 0 } : { duration: 0.75, ease: EASE }

  useEffect(() => {
    if (!started || reduceMotion || !onScreen || stage === 'sent') return

    let delay: number
    let step: () => void

    if (stage === 'typing' && typed < message.length) {
      const previous = message[typed - 1] ?? ''
      delay = timing.perCharacter + (/[,.]/.test(previous) ? timing.pauseAfterPunctuation : 0)
      step = () => setTyped(count => count + 1)
    } else if (stage === 'typing') {
      delay = timing.beforeSeal
      step = () => setStage('pressing')
    } else if (stage === 'pressing') {
      delay = timing.press
      step = () => setStage('sealing')
    } else {
      delay = timing.sealHold
      step = () => setStage('sent')
    }

    const key = `${stage}:${typed}`
    const waited = waitedRef.current.step === key ? waitedRef.current.ms : 0
    const begun = performance.now() - waited
    const timer = window.setTimeout(step, Math.max(0, delay * 1000 - waited))

    return () => {
      waitedRef.current = { step: key, ms: performance.now() - begun }
      window.clearTimeout(timer)
    }
  }, [started, reduceMotion, onScreen, stage, typed, message, timing])

  return (
    <m.section
      aria-label={LETTER.eyebrow}
      className='ea-pad'
      initial={{ clipPath: 'inset(0% 0% 0% 100%)' }}
      animate={started ? { clipPath: 'inset(-12% -12% -28% -12%)' } : undefined}
      transition={reveal(reduceMotion, MOTION.delays.pad, 1.15)}
    >
      <p className='sr-only'>{`${LETTER.greeting} ${LETTER.messages[0]}`}</p>

      <m.div
        aria-hidden
        className='ea-pad-inner'
        whileHover={reduceMotion ? undefined : { y: -3, scale: 1.01, rotate: -0.35 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20, mass: 0.7 }}
      >
        <AnimatePresence mode='wait' initial={false}>
          {stage === 'typing' || stage === 'pressing' ? (
            <m.div
              key='sheet'
              className='ea-letter-sheet'
              initial={{ opacity: 0, transform: 'translateY(28px) rotate(-1.4deg)' }}
              animate={{ opacity: 1, transform: 'translateY(0px) rotate(-1.4deg)' }}
              exit={{ opacity: 0, transform: 'translateY(40px) scale(0.94) rotate(-1.4deg)' }}
              transition={swap}
            >
              <p className='ea-letter-eyebrow'>{LETTER.eyebrow}</p>
              <span className={cn('ea-letter-stamp', finished && 'is-ready', stage === 'pressing' && 'is-pressed')}>
                {LETTER.stamp}
              </span>
              <p className='ea-letter-greeting'>{LETTER.greeting}</p>
              <p className='ea-letter-field ea-letter-read'>
                {shown}
                {stage === 'typing' && !reduceMotion && <span className='ea-letter-caret' />}
              </p>
              <p className='ea-letter-meta'>
                {LETTER.counter} {pad(1)}
              </p>
            </m.div>
          ) : stage === 'sealing' ? (
            <m.div
              key='envelope'
              className='ea-letter-envelope-view'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: '70%', rotate: 8 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.9, ease: [0.6, 0, 0.35, 1] }}
            >
              <p className='ea-letter-eyebrow'>
                {LETTER.sealing} · {formatRealDate(now, true)}
              </p>
              <Envelope date={formatRealDate(now, false)} />
            </m.div>
          ) : (
            <m.div
              key='sent'
              className='ea-letter-sheet'
              initial={{ opacity: 0, y: 18, scale: 0.96, rotate: -1.4 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: -1.4 }}
              transition={
                reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 360, damping: 24, mass: 0.72 }
              }
            >
              <p className='ea-letter-eyebrow'>{LETTER.eyebrow}</p>
              <span className='ea-letter-stamp is-ready is-pressed'>Sent</span>
              <div className='mt-5 flex flex-col gap-1.5'>
                <p className='font-ea-display text-ea-ink text-[clamp(24px,2.4vw,32px)] leading-none font-black tracking-[-0.03em] uppercase'>
                  Sent
                </p>
                <p className='font-ea-mono text-ea-muted text-[13px] leading-relaxed'>
                  Out for dispatch · {formatRealDate(now, true)}
                </p>
              </div>
              <div className='mt-auto flex items-end justify-between gap-4 pt-4'>
                <p className='ea-letter-meta !mt-0'>
                  {LETTER.postmark} · {formatRealDate(now, false)}
                </p>
                {signatureSrc && (
                  <img
                    src={signatureSrc}
                    alt=''
                    width={517}
                    height={385}
                    draggable={false}
                    className='h-8 w-auto object-contain opacity-90 sm:h-9'
                  />
                )}
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </m.div>
    </m.section>
  )
}

const COVER_ART = {
  sunrise: AuthorCoverSunrise,
  lamp: AuthorCoverLamp,
  path: AuthorCoverPath,
  days: AuthorCoverDays
}

const TURN_SPRING = { stiffness: 160, damping: 20, mass: 0.7 }
const OPEN_SPRING = { stiffness: 90, damping: 17, mass: 0.9 }
const REST = { rotateY: -24, rotateX: 6 }

const FeaturedBook = () => {
  const { BOOK_CARD, BOOKS, MOTION, NAME } = useHeroContext()
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [cycled, setCycled] = useState(false)
  const [hovered, setHovered] = useState(false)

  const swapRef = useRef<number | null>(null)
  const shownRef = useRef<{ index: number; ms: number } | null>(null)

  const reduceMotion = useReduce()
  const started = useIntroStarted()
  const onScreen = useHeroOnScreen()
  const finePointer = useMediaQuery(MEDIA.finePointer)
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const peek = useMotionValue(0)
  const openness = useMotionValue(0)
  const springX = useSpring(pointerX, TURN_SPRING)
  const springY = useSpring(pointerY, TURN_SPRING)
  const springPeek = useSpring(peek, TURN_SPRING)
  const springOpen = useSpring(openness, OPEN_SPRING)

  const rotateY = useTransform(
    [springX, springOpen],
    ([x, o]: number[]) => (REST.rotateY + x * MOTION.bookTilt) * (1 - o) + x * 3 * o
  )
  const rotateX = useTransform(
    [springY, springOpen],
    ([y, o]: number[]) => (REST.rotateX - y * MOTION.bookTilt * 0.5) * (1 - o) - y * 2 * o
  )
  const shiftX = useTransform(springOpen, value => `${value * 50}%`)
  const scale = useTransform(springOpen, value => 1 + value * 0.2)
  const shadowScale = useTransform(springOpen, value => 1 + value * 1.1)
  const coverRotate = useTransform(
    [springPeek, springOpen],
    ([p, o]: number[]) => -Math.max(p * MOTION.bookOpen, o * 178)
  )

  const turnActive = finePointer && !reduceMotion
  const { delays } = MOTION
  const book = BOOKS[index]
  const CoverArt = COVER_ART[book.art as keyof typeof COVER_ART]

  const coverStyle = {
    rotateY,
    rotateX,
    x: shiftX,
    scale,
    '--ea-cover': book.colors.cover,
    '--ea-cover-type': book.colors.type,
    '--ea-spine': book.colors.spine
  } as MotionStyle

  const closeBook = useCallback(() => {
    setOpen(false)
    openness.set(0)
  }, [openness])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeBook()
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [open, closeBook])

  useEffect(() => {
    return () => {
      if (swapRef.current) window.clearTimeout(swapRef.current)
    }
  }, [])

  const handleClick = () => {
    peek.set(0)
    pointerX.set(0)
    pointerY.set(0)
    if (!open) {
      setOpen(true)
      openness.set(0)
      return
    }
    closeBook()
  }

  const stepVolume = (delta: number) => {
    setCycled(true)
    setIndex(current => (current + delta + BOOKS.length) % BOOKS.length)
  }

  useEffect(() => {
    if (!started || hovered || open || reduceMotion || !onScreen) return

    const shown = shownRef.current?.index === index ? shownRef.current.ms : 0
    const begun = performance.now() - shown

    const timer = window.setTimeout(
      () => {
        setCycled(true)
        setIndex(current => (current + 1) % BOOKS.length)
      },
      Math.max(0, MOTION.bookCycle * 1000 - shown)
    )

    return () => {
      shownRef.current = { index, ms: performance.now() - begun }
      window.clearTimeout(timer)
    }
  }, [started, hovered, open, reduceMotion, onScreen, index, MOTION.bookCycle, BOOKS.length])

  useEffect(() => {
    shownRef.current = null
  }, [hovered, open])

  const handlePointerEnter = () => {
    setHovered(true)
    if (turnActive && !open) peek.set(1)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!turnActive || open) return
    const rect = event.currentTarget.getBoundingClientRect()
    pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1)
    pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1)
  }

  const handlePointerLeave = () => {
    setHovered(false)
    pointerX.set(0)
    pointerY.set(0)
    peek.set(0)
  }

  return (
    <figure className='ea-book'>
      <m.button
        type='button'
        aria-expanded={open}
        aria-label={`${open ? BOOK_CARD.close : BOOK_CARD.open} ${book.title}`}
        className='ea-book-frame block w-full cursor-pointer overflow-hidden'
        initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
        animate={started ? { clipPath: 'inset(0% 0% 0% 0%)' } : undefined}
        whileHover={reduceMotion ? undefined : { scale: 1.028, y: -3 }}
        whileTap={reduceMotion ? undefined : { scale: 0.96, y: 1.5 }}
        transition={{
          ...reveal(reduceMotion, delays.book, 1.05),
          scale: { type: 'spring', stiffness: 460, damping: 18 },
          y: { type: 'spring', stiffness: 460, damping: 18 }
        }}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
      >
        <span aria-hidden className='ea-book-stage'>
          <m.span className='ea-book-shadow' style={{ scaleX: shadowScale }} />

          <AnimatePresence initial={false}>
            <m.span
              key={index}
              className='ea-book-slot'
              initial={{ transform: 'translateX(100%)' }}
              animate={{ transform: 'translateX(0%)' }}
              exit={{ transform: 'translateX(-100%)' }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
            >
              <m.span
                className='ea-book-3d'
                style={coverStyle}
                initial={cycled ? false : { y: '18%', opacity: 0 }}
                animate={started ? { y: '0%', opacity: 1 } : undefined}
                transition={reveal(reduceMotion, delays.book + 0.35, 1.1)}
              >
                <span className='ea-book-back' />
                <span className='ea-book-edge' />
                <span className='ea-book-spine'>
                  <span>{book.title}</span>
                </span>
                <span className='ea-book-page'>
                  <span className='ea-book-page-text'>{book.text}</span>
                  <span className='ea-book-folio'>{BOOK_CARD.folio}</span>
                </span>
                <span className='ea-book-hinge'>
                  <m.span className='ea-book-cover' style={{ rotateY: coverRotate }}>
                    <span className='ea-book-cover-front'>
                      <CoverArt className='ea-book-art' />
                      <span className='ea-book-title font-ea-display'>
                        {book.coverLines.map(line => (
                          <span key={line} className='block'>
                            {line}
                          </span>
                        ))}
                      </span>
                      <span className='ea-book-byline'>
                        <span>{`${NAME.first} ${NAME.last}`.trim()}</span>
                      </span>
                    </span>
                    <span className='ea-book-cover-inside'>
                      <span className='ea-book-page-chapter'>{book.chapter}</span>
                      <span className='ea-book-inside-title font-ea-display'>{book.chapterTitle}</span>
                    </span>
                  </m.span>
                </span>
              </m.span>
            </m.span>
          </AnimatePresence>
        </span>
      </m.button>
      <p className='sr-only' aria-live='polite'>
        {open ? `${book.title}. ${book.chapter}: ${book.chapterTitle}. ${book.text}` : ''}
      </p>

      <figcaption className='ea-book-caption flex items-center gap-3'>
        <m.span
          className='ea-book-label text-ea-ink mr-auto text-[15px] font-medium whitespace-nowrap'
          initial={{ opacity: 0, transform: 'translateX(-12px)' }}
          animate={started ? { opacity: 1, transform: 'translateX(0px)' } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.45, 0.8)}
        >
          <m.span
            key={index}
            className='block'
            initial={{ opacity: 0, transform: 'translateY(6px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
          >
            {book.label}
          </m.span>
        </m.span>
        <m.span
          className='ea-book-topics text-ea-muted text-[13px] whitespace-nowrap'
          initial={{ opacity: 0 }}
          animate={started ? { opacity: 1 } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.6, 0.8)}
        >
          <m.span
            key={index}
            className='block'
            initial={{ opacity: 0, transform: 'translateY(6px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
          >
            {book.topics.map((topic, position) => (
              <Fragment key={topic}>
                {position > 0 && (
                  <span aria-hidden className='text-ea-accent'>
                    {' / '}
                  </span>
                )}
                {topic}
              </Fragment>
            ))}
          </m.span>
        </m.span>
        <m.a
          href={BOOK_CARD.href}
          aria-label={`Inspect ${book.title}`}
          className='ea-book-arrow relative shrink-0 rounded-full after:absolute after:-inset-2'
          initial={{ transform: 'scale(0) rotate(-90deg)' }}
          animate={started ? { transform: 'scale(1) rotate(0deg)' } : undefined}
          whileHover={reduceMotion ? undefined : { scale: 1.16, rotate: 6 }}
          whileTap={reduceMotion ? undefined : { scale: 0.86 }}
          transition={{
            ...reveal(reduceMotion, delays.book + 0.7, 0.7),
            scale: { type: 'spring', stiffness: 540, damping: 16 },
            rotate: { type: 'spring', stiffness: 540, damping: 16 }
          }}
        >
          <span className='ea-cta-mark ea-cta-diagonal'>
            <ArrowUpRightIcon aria-hidden className='ea-cta-arrow ea-cta-arrow-out' strokeWidth={2} />
            <ArrowUpRightIcon aria-hidden className='ea-cta-arrow ea-cta-arrow-in' strokeWidth={2} />
          </span>
        </m.a>
      </figcaption>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && (
              <m.div
                role='dialog'
                aria-modal='true'
                aria-label={`${book.label}: ${book.title}`}
                className='fixed inset-0 z-50 flex items-center justify-center bg-[#171412]/50 p-4 backdrop-blur-md sm:p-8'
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.24, ease: EASE }}
                onClick={closeBook}
              >
                <m.div
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.72, y: -48 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.72, y: -48 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 360, damping: 26, mass: 0.76 }
                  }
                  onClick={e => e.stopPropagation()}
                  style={{ willChange: 'transform, opacity' }}
                  className='relative w-full max-w-[900px] overflow-hidden rounded-[24px] border border-[#171412]/14 bg-[#f6f4f0] p-5 text-[#171412] shadow-[0_40px_100px_-24px_rgba(23,20,18,0.5)] sm:p-8 md:p-10'
                >
                  {/* Top Bar: Volume meta + Cross minimize button */}
                  <div className='flex items-center justify-between gap-4 border-b border-[#171412]/10 pb-4 sm:pb-5'>
                    <div className='flex flex-wrap items-baseline gap-3'>
                      <span className='font-ea-mono text-[12px] font-semibold tracking-[0.18em] text-[#ff4829] uppercase'>
                        {book.label}
                      </span>
                      <span aria-hidden className='text-[#171412]/25'>
                        /
                      </span>
                      <span className='font-ea-mono text-[12px] tracking-[0.12em] text-[#77716e] uppercase'>
                        {book.topics.join(' · ')}
                      </span>
                    </div>

                    <m.button
                      type='button'
                      aria-label='Minimize volume view'
                      onClick={closeBook}
                      whileHover={reduceMotion ? undefined : { scale: 1.12, rotate: 90 }}
                      whileTap={reduceMotion ? undefined : { scale: 0.88 }}
                      transition={{ type: 'spring', stiffness: 520, damping: 18, mass: 0.6 }}
                      className='inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#171412]/16 bg-[#fbf9f5] text-[#171412] transition-colors hover:border-[#171412] hover:bg-[#171412] hover:text-[#f6f4f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4829]'
                    >
                      <XIcon className='h-4.5 w-4.5' strokeWidth={2.2} aria-hidden />
                    </m.button>
                  </div>

                  {/* Middle Expanded Book Spread */}
                  <AnimatePresence mode='wait' initial={false}>
                    <m.div
                      key={index}
                      initial={reduceMotion ? { opacity: 1 } : { opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
                      transition={{ duration: reduceMotion ? 0 : 0.24, ease: EASE }}
                      className='mt-6 grid items-center gap-6 sm:mt-8 md:grid-cols-[260px_1fr] md:gap-9'
                    >
                      {/* Expanded Front Cover */}
                      <div
                        className='relative mx-auto flex aspect-[0.72] w-full max-w-[230px] flex-col justify-between overflow-hidden rounded-[6px_14px_14px_6px] p-6 shadow-[0_24px_48px_-18px_rgba(23,20,18,0.38),inset_6px_0_0_rgba(255,255,255,0.28)] sm:max-w-[260px]'
                        style={{ background: book.colors.cover, color: book.colors.type }}
                      >
                        <CoverArt className='pointer-events-none absolute inset-0 h-full w-full' />
                        <span
                          aria-hidden
                          className='pointer-events-none absolute inset-y-0 left-0 w-2.5 opacity-60'
                          style={{ background: book.colors.spine }}
                        />
                        <div className='font-ea-display relative text-[28px] leading-[0.92] font-black tracking-[-0.02em] uppercase'>
                          {book.coverLines.map(line => (
                            <span key={line} className='block'>
                              {line}
                            </span>
                          ))}
                        </div>
                        <div className='relative flex items-center justify-between text-[10px] font-semibold tracking-[0.22em] uppercase'>
                          <span>{`${NAME.first} ${NAME.last}`.trim()}</span>
                          <span>{BOOK_CARD.folio}</span>
                        </div>
                      </div>

                      {/* Expanded Open Manuscript Page */}
                      <div className='flex flex-col rounded-2xl border border-[#171412]/10 bg-[#fbf9f5] p-6 shadow-[inset_12px_0_28px_-22px_rgba(23,20,18,0.16)] sm:p-8'>
                        <p className='font-ea-mono text-[11.5px] font-semibold tracking-[0.2em] text-[#ff4829] uppercase'>
                          {book.chapter}
                        </p>
                        <h3 className='font-ea-display mt-2 text-[26px] leading-[0.98] font-black tracking-[-0.025em] text-[#171412] uppercase sm:text-[34px]'>
                          {book.chapterTitle}
                        </h3>
                        <hr className='my-5 h-[2px] w-14 border-0 bg-[#ff4829]' />
                        <p className='text-[16px] leading-[1.68] text-[#2a2522] sm:text-[18px]'>
                          {book.text}
                        </p>

                        <div className='mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#171412]/10 pt-5'>
                          <div className='flex items-center gap-2'>
                            <m.button
                              type='button'
                              aria-label='Previous volume'
                              onClick={() => stepVolume(-1)}
                              whileHover={reduceMotion ? undefined : { scale: 1.08 }}
                              whileTap={reduceMotion ? undefined : { scale: 0.9 }}
                              transition={{ type: 'spring', stiffness: 520, damping: 18 }}
                              className='inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#171412]/15 bg-[#f6f4f0] text-[#171412] transition-colors hover:border-[#171412] hover:bg-[#171412] hover:text-[#f6f4f0]'
                            >
                              <ChevronLeftIcon className='h-4 w-4' strokeWidth={2} aria-hidden />
                            </m.button>
                            <span className='font-ea-mono px-2 text-[11.5px] tracking-[0.14em] text-[#77716e] uppercase'>
                              {pad(index + 1)} / {pad(BOOKS.length)}
                            </span>
                            <m.button
                              type='button'
                              aria-label='Next volume'
                              onClick={() => stepVolume(1)}
                              whileHover={reduceMotion ? undefined : { scale: 1.08 }}
                              whileTap={reduceMotion ? undefined : { scale: 0.9 }}
                              transition={{ type: 'spring', stiffness: 520, damping: 18 }}
                              className='inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#171412]/15 bg-[#f6f4f0] text-[#171412] transition-colors hover:border-[#171412] hover:bg-[#171412] hover:text-[#f6f4f0]'
                            >
                              <ChevronRightIcon className='h-4 w-4' strokeWidth={2} aria-hidden />
                            </m.button>
                          </div>

                          <ShinyButton
                            variant='ink'
                            size='sm'
                            href={BOOK_CARD.href}
                            onClick={closeBook}
                            ariaLabel='Inspect instruments'
                          >
                            <span>Inspect instruments</span>
                            <ArrowUpRightIcon className='h-3.5 w-3.5' strokeWidth={2} aria-hidden />
                          </ShinyButton>
                        </div>
                      </div>
                    </m.div>
                  </AnimatePresence>
                </m.div>
              </m.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </figure>
  )
}

const DEPTH_SPRING = { stiffness: 110, damping: 18, mass: 0.55 }
const SPOT_SPRING = { stiffness: 440, damping: 34, mass: 0.5 }
const MAGNET_SCALE_SPRING = { stiffness: 205, damping: 14, mass: 0.56 }
const MAGNET_FOLLOW_SPRING = { stiffness: 170, damping: 11.5, mass: 0.5 }

const HeroSection = () => {
  const { BOOKS, IMAGES, LETTER: letter, MOTION, NAME, REDUCED, SOCIAL_LINKS } = useHeroContext()
  const [opened, setOpened] = useState(false)
  const [spotReady, setSpotReady] = useState(false)
  const [onScreen, setOnScreen] = useState(true)
  const [portraitFailed, setPortraitFailed] = useState(false)

  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const spotOpenRef = useRef(false)
  const prevPointerXRef = useRef<number | null>(null)
  const magnetLatchRef = useRef(false)
  const waveDecayRef = useRef<number | undefined>(undefined)
  const heroRectRef = useRef<{ left: number; top: number; width: number; height: number } | null>(null)
  const pendingPointerRef = useRef<{ clientX: number; clientY: number } | null>(null)
  const pointerRafRef = useRef<number | null>(null)

  const reduceMotion = useReduce()
  const finePointer = useMediaQuery(MEDIA.finePointer)
  const composition = useMediaQuery(MEDIA.composition)
  const mediaReduced = useMediaQuery(MEDIA.reducedMotion)
  const prefersReduced = REDUCED ?? mediaReduced
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const depthX = useSpring(pointerX, DEPTH_SPRING)
  const depthY = useSpring(pointerY, DEPTH_SPRING)
  const firstX = useTransform(depthX, value => value * -MOTION.depth.first)
  const firstY = useTransform(depthY, value => value * -MOTION.depth.first * 0.4)

  const magnetTarget = useMotionValue(0)
  const magnetSpring = useSpring(magnetTarget, MAGNET_SCALE_SPRING)
  const magnetPullX = useMotionValue(0)
  const magnetPullY = useMotionValue(0)
  const magnetFollowX = useSpring(magnetPullX, MAGNET_FOLLOW_SPRING)
  const magnetFollowY = useSpring(magnetPullY, MAGNET_FOLLOW_SPRING)
  const letterWaveTarget = useMotionValue(0)

  const lastScale = useTransform(magnetSpring, [0, 1], [1, composition ? 0.54 : 0.52])
  const lastX = useTransform(
    [depthX, magnetFollowX],
    ([dx, mx]: number[]) => dx * -MOTION.depth.last + mx
  )
  const lastY = useTransform(
    [depthY, magnetFollowY],
    ([dy, my]: number[]) => dy * -MOTION.depth.last * 0.3 + my
  )
  const portraitX = useTransform(depthX, value => value * MOTION.depth.portrait)

  const spotX = useMotionValue(0)
  const spotY = useMotionValue(0)
  const spotRadius = useMotionValue(0)
  const spotCentreX = useSpring(spotX, SPOT_SPRING)
  const spotCentreY = useSpring(spotY, SPOT_SPRING)
  const spotXVar = useMotionTemplate`${spotCentreX}px`
  const spotYVar = useMotionTemplate`${spotCentreY}px`
  const spotRadiusVar = useMotionTemplate`${spotRadius}px`

  const { delays, spotlight } = MOTION
  const depthActive = finePointer && !reduceMotion
  const spotActive = depthActive && composition && spotReady
  const started = opened || prefersReduced

  const spotStyle = { '--ea-spot-x': spotXVar, '--ea-spot-y': spotYVar, '--ea-spot-r': spotRadiusVar } as MotionStyle

  const resetMagnet = useCallback(() => {
    if (waveDecayRef.current !== undefined) {
      window.clearTimeout(waveDecayRef.current)
      waveDecayRef.current = undefined
    }
    magnetLatchRef.current = false
    magnetTarget.set(0)
    magnetPullX.set(0)
    magnetPullY.set(0)
    letterWaveTarget.set(0)
  }, [letterWaveTarget, magnetPullX, magnetPullY, magnetTarget])

  useEffect(() => {
    if (!depthActive) resetMagnet()
  }, [depthActive, resetMagnet])

  useEffect(() => {
    const target = canvasRef.current ?? sectionRef.current
    if (!target) return

    const syncRect = () => {
      const rect = target.getBoundingClientRect()
      heroRectRef.current = {
        left: rect.left,
        top: rect.top,
        width: Math.max(rect.width, 1),
        height: Math.max(rect.height, 1),
      }
    }

    const invalidateRect = () => {
      heroRectRef.current = null
    }

    syncRect()
    const observer = new ResizeObserver(invalidateRect)
    observer.observe(target)
    window.addEventListener('scroll', invalidateRect, { passive: true })
    window.addEventListener('resize', invalidateRect, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', invalidateRect)
      window.removeEventListener('resize', invalidateRect)
      if (waveDecayRef.current !== undefined) {
        window.clearTimeout(waveDecayRef.current)
      }
      if (pointerRafRef.current !== null) {
        window.cancelAnimationFrame(pointerRafRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!started) return
    const timer = window.setTimeout(() => setSpotReady(true), spotlight.readyAfter * 1000)
    return () => window.clearTimeout(timer)
  }, [started, spotlight.readyAfter])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    let visible = true
    const update = () => setOnScreen(visible && !document.hidden)

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })

    observer.observe(section)
    document.addEventListener('visibilitychange', update)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  const handleSplashOpen = useCallback(() => setOpened(true), [])

  const processPointerFrame = useCallback(() => {
    pointerRafRef.current = null
    const sample = pendingPointerRef.current
    if (!sample || !depthActive) return

    const { clientX, clientY } = sample
    pointerX.set((clientX / window.innerWidth) * 2 - 1)
    pointerY.set((clientY / window.innerHeight) * 2 - 1)

    const prevX = prevPointerXRef.current
    const vx = prevX === null ? 0 : clientX - prevX
    prevPointerXRef.current = clientX

    let heroRect = heroRectRef.current
    if (!heroRect) {
      const el = canvasRef.current ?? sectionRef.current
      if (el) {
        const rect = el.getBoundingClientRect()
        heroRect = {
          left: rect.left,
          top: rect.top,
          width: Math.max(rect.width, 1),
          height: Math.max(rect.height, 1),
        }
        heroRectRef.current = heroRect
      }
    }

    const rx = heroRect ? (clientX - heroRect.left) / heroRect.width : clientX / window.innerWidth
    const ry = heroRect ? (clientY - heroRect.top) / heroRect.height : clientY / window.innerHeight

    const inBookZone = composition && rx > 0.72 && ry < 0.27
    const inNameBand = ry >= 0.12 && ry <= 0.72 && !inBookZone
    const sweepingLeft = vx < -1.1

    if (!inNameBand || rx < 0.22 || (magnetLatchRef.current && rx > 0.96 && vx > 2.5)) {
      if (magnetLatchRef.current || magnetTarget.get() > 0) {
        resetMagnet()
      }
    } else {
      if (
        (sweepingLeft && rx >= 0.28 && rx <= 1.0) ||
        (magnetLatchRef.current && rx >= 0.24 && rx <= 0.96) ||
        (rx >= 0.42 && rx <= 0.84)
      ) {
        magnetLatchRef.current = true
      }

      const magnetLevel = magnetLatchRef.current ? 1 : rx > 0.84 ? 0.34 : 0
      magnetTarget.set(magnetLevel)

      if (magnetLevel > 0) {
        const restPullX = Math.max(-16, Math.min(12, (rx - 0.74) * 38)) * magnetLevel
        const kickPullX = Math.max(-24, Math.min(14, (rx - 0.74) * 38 + vx * 0.75)) * magnetLevel
        const targetPullY = Math.max(-22, Math.min(22, (ry - 0.42) * 56)) * magnetLevel
        const restWave = Math.max(-10, Math.min(10, (rx - 0.74) * 14)) * magnetLevel
        const kickWave = Math.max(-26, Math.min(22, vx * 1.15 + (rx - 0.74) * 14)) * magnetLevel

        magnetPullX.set(kickPullX)
        magnetPullY.set(targetPullY)
        letterWaveTarget.set(kickWave)

        if (waveDecayRef.current !== undefined) window.clearTimeout(waveDecayRef.current)
        waveDecayRef.current = window.setTimeout(() => {
          magnetPullX.set(restPullX)
          letterWaveTarget.set(restWave)
        }, 85)
      }
    }

    if (!spotActive || !heroRect) return

    const x = clientX - heroRect.left
    const y = clientY - heroRect.top

    if (!spotOpenRef.current) {
      spotOpenRef.current = true
      if (spotRadius.get() < 1) {
        spotCentreX.jump(x)
        spotCentreY.jump(y)
      }
      animate(spotRadius, spotlight.radius, { duration: 0.6, ease: EASE })
    }

    spotX.set(x)
    spotY.set(y)
  }, [
    composition,
    depthActive,
    letterWaveTarget,
    magnetPullX,
    magnetPullY,
    magnetTarget,
    pointerX,
    pointerY,
    resetMagnet,
    spotActive,
    spotCentreX,
    spotCentreY,
    spotRadius,
    spotX,
    spotY,
    spotlight.radius,
  ])

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!depthActive) return
    pendingPointerRef.current = { clientX: event.clientX, clientY: event.clientY }
    if (pointerRafRef.current === null) {
      pointerRafRef.current = window.requestAnimationFrame(processPointerFrame)
    }
  }

  const handlePointerLeave = () => {
    if (pointerRafRef.current !== null) {
      window.cancelAnimationFrame(pointerRafRef.current)
      pointerRafRef.current = null
    }
    pendingPointerRef.current = null
    pointerX.set(0)
    pointerY.set(0)
    prevPointerXRef.current = null
    resetMagnet()
    spotOpenRef.current = false
    animate(spotRadius, 0, { duration: 0.45, ease: EASE })
  }

  const activePortraitSrc = IMAGES.portrait?.src ?? ''

  const renderElbowPlinth = (ink = false) => (
    <div aria-hidden className={cn('ea-elbow-plinth', ink && 'ea-elbow-plinth-ink')}>
      <div className='ea-elbow-plinth-top'>
        <span className='ea-elbow-contact-shadow' />
      </div>
      <div className='ea-elbow-plinth-rule' />
      <div className='ea-elbow-plinth-face'>
        <span className='ea-elbow-plinth-spine' />
        <div className='ea-elbow-plinth-meta'>
          <span className='ea-elbow-plinth-cross'>+</span>
          <span className='ea-elbow-plinth-code'>FOLIO REST</span>
          <span className='ea-elbow-plinth-num'>01</span>
        </div>
      </div>
    </div>
  )

  return (
    <section
      ref={sectionRef}
      id='top'
      aria-label={`${NAME.first} ${NAME.last}`}
      className='ea-hero bg-ea-page text-ea-ink font-ea-sans relative'
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <AuthorInkFilters />
      {!prefersReduced && <InkSplash onOpen={handleSplashOpen} />}

      <IntroContext.Provider value={started}>
        <HeroNavbar />

        <div className='ea-wrap ea-stage'>
          <m.div
            ref={canvasRef}
            className='ea-canvas'
            data-has-socials={SOCIAL_LINKS.length > 0 ? 'true' : undefined}
            style={spotStyle}
          >
            <div className='ea-figure'>
              <div className='ea-layer ea-layer-name ea-layer-base'>
                <h1 className='ea-name font-ea-display font-black uppercase'>
                  <span className='sr-only'>{`${NAME.first} ${NAME.last}`}</span>

                  <m.span className='ea-name-first text-ea-accent' style={{ x: firstX, y: firstY, willChange: 'transform' }}>
                    <MaskedWord text={NAME.first} delay={delays.first} from='below' />
                  </m.span>
                  <m.span
                    className='ea-name-last text-ea-ink'
                    style={{
                      x: lastX,
                      y: lastY,
                      scale: lastScale,
                      transformOrigin: 'right center',
                      willChange: 'transform',
                    }}
                  >
                    <MaskedWord
                      text={NAME.last}
                      delay={delays.last}
                      from='above'
                      reverse
                      magnetX={depthActive ? letterWaveTarget : undefined}
                    />
                  </m.span>
                </h1>
              </div>

              {spotActive && (
                <div aria-hidden className='ea-layer ea-layer-name ea-layer-ink'>
                  <div className='ea-name font-ea-display font-black uppercase'>
                    <m.span className='ea-name-first ea-ink-first' style={{ x: firstX, y: firstY, willChange: 'transform' }}>
                      {NAME.first}
                    </m.span>
                    <m.span
                      className='ea-name-last ea-ink-last'
                      style={{
                        x: lastX,
                        y: lastY,
                        scale: lastScale,
                        transformOrigin: 'right center',
                        willChange: 'transform',
                      }}
                    >
                      <MagneticInkWord text={NAME.last} magnetX={letterWaveTarget} />
                    </m.span>
                  </div>
                </div>
              )}

              <div className='ea-layer ea-layer-portrait ea-layer-base'>
                {IMAGES.portrait && !portraitFailed && (
                  <m.div
                    className='ea-portrait ea-portrait-stage origin-bottom'
                    style={{ x: portraitX, willChange: 'transform' }}
                    initial={{ clipPath: 'inset(100% 0% 0% 0%)', scale: 1.06 }}
                    animate={started ? { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 } : undefined}
                    transition={reveal(reduceMotion, delays.portrait, 1.3)}
                  >
                    {renderElbowPlinth(false)}
                    <m.img
                      src={activePortraitSrc}
                      alt={IMAGES.portrait.alt}
                      width={IMAGES.portrait.width}
                      height={IMAGES.portrait.height}
                      referrerPolicy='no-referrer'
                      fetchPriority='high'
                      decoding='async'
                      onError={() => setPortraitFailed(true)}
                      style={{ transformOrigin: 'bottom center', willChange: 'transform' }}
                      animate={
                        started && !reduceMotion
                          ? { scaleY: [1, 1.0055, 1], scaleX: [1, 1.002, 1] }
                          : undefined
                      }
                      transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
                      className='ea-portrait-img ea-portrait-lit'
                    />
                  </m.div>
                )}
              </div>

              {spotActive && IMAGES.portrait && !portraitFailed && (
                <div aria-hidden className='ea-layer ea-layer-portrait ea-layer-ink'>
                  <m.div className='ea-portrait ea-portrait-stage origin-bottom' style={{ x: portraitX, willChange: 'transform' }}>
                    {renderElbowPlinth(true)}
                    <m.img
                      src={activePortraitSrc}
                      alt=''
                      width={IMAGES.portrait.width}
                      height={IMAGES.portrait.height}
                      referrerPolicy='no-referrer'
                      decoding='async'
                      style={{ transformOrigin: 'bottom center', willChange: 'transform' }}
                      animate={
                        started && !reduceMotion
                          ? { scaleY: [1, 1.0055, 1], scaleX: [1, 1.002, 1] }
                          : undefined
                      }
                      transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
                      className='ea-portrait-img ea-ink-portrait'
                    />
                  </m.div>
                </div>
              )}
            </div>

            <AuthorIntro />
            <OnScreenContext.Provider value={onScreen}>
              {letter.messages.length > 0 && <TomorrowLetter />}
              {BOOKS.length > 0 && <FeaturedBook />}
            </OnScreenContext.Provider>
            {SOCIAL_LINKS.length > 0 && <SocialLinks />}
          </m.div>
        </div>
      </IntroContext.Provider>
    </section>
  )
}

/* ----------------------------- Root ----------------------------- */

const FILL = { width: '100%' } as const

const BLOCK_CSS = `
[data-slot='editorial-hero'],
.ea-hero {
  --color-ea-page: #f6f4f0;
  --color-ea-accent: #ff4829;
  --color-ea-ink: #171412;
  --color-ea-muted: #77716e;
  --color-ea-paper: #efe9df;

  --font-ea-display: 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-ea-sans: 'Figtree', ui-sans-serif, system-ui, sans-serif;
  --font-ea-mono: 'IBM Plex Mono', ui-monospace, 'Courier New', monospace;
}

.ea-hero {
  --ea-gutter: 16px;
  --ea-nav-h: 84px;
  --ea-w: min(100cqw - 2 * var(--ea-gutter), 1440px);
  container-type: inline-size;
  min-height: 100svh;
  overflow: clip;
}

@media (min-width: 640px) {
  .ea-hero {
    --ea-gutter: 24px;
  }
}

@media (min-width: 1024px) {
  .ea-hero {
    --ea-gutter: 40px;
  }
}

.ea-wrap {
  width: var(--ea-w);
  margin-inline: auto;
}

.ea-nav {
  container-type: inline-size;
  display: grid;
  grid-template-columns: repeat(4, auto);
  justify-content: space-between;
  align-items: center;
  row-gap: 6px;
  padding-block: 14px 6px;
}

.ea-nav-logo {
  grid-row: 1;
  grid-column: 1 / -1;
  justify-self: center;
  font-size: 26px;
}

.ea-nav-logo-img {
  display: block;
  height: 36px;
  width: auto;
  object-fit: contain;
  opacity: 0.94;
}

.ea-nav-cta {
  grid-row: 1;
  grid-column: 1 / -1;
  justify-self: end;
}

.ea-nav-left,
.ea-nav-right {
  display: contents;
  white-space: nowrap;
}

.ea-nav-left > li,
.ea-nav-right > li {
  grid-row: 2;
}

@media (max-width: 1023px) {
  .ea-nav-cta .ea-cta {
    width: 46px;
    height: 46px;
    gap: 0;
    padding: 0;
    justify-content: center;
  }

  .ea-nav-cta .ea-cta-label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}

.ea-nav-status {
  display: none;
}

.ea-roll {
  position: relative;
  display: inline-block;
  overflow: hidden;
  line-height: 1.25;
}

.ea-roll > span {
  display: block;
  will-change: transform;
  backface-visibility: hidden;
  transition: transform 0.46s cubic-bezier(0.22, 1, 0.36, 1);
}

.ea-roll > span + span {
  position: absolute;
  inset: 0;
  transform: translateY(100%);
}

@media (hover: hover) {
  .ea-nav-link:hover .ea-roll > span:first-child {
    transform: translateY(-100%);
  }

  .ea-nav-link:hover .ea-roll > span + span {
    transform: translateY(0);
  }
}

.ea-nav-link {
  font-size: clamp(12px, 3.2vw, 13px);
  letter-spacing: 0.06em;
}

.ea-nav-link[aria-current='page']::before {
  content: '';
  width: 8px;
  height: 1.5px;
  background: currentColor;
}

@media (min-width: 640px) {
  .ea-nav {
    --ea-nav-u: calc(100cqw / 1280);
    --ea-nav-gap: clamp(16px, 2.4vw, 26px);
    grid-template-columns: 1fr auto 1fr;
    grid-template-areas: 'left logo right';
    justify-content: normal;
    height: var(--ea-nav-h);
    padding-block: 0;
  }

  .ea-nav-logo {
    grid-area: logo;
    font-size: clamp(24px, 27 * var(--ea-nav-u), 30px);
  }

  .ea-nav-logo-img {
    height: clamp(38px, 46 * var(--ea-nav-u), 52px);
  }

  .ea-nav-left,
  .ea-nav-right {
    display: flex;
  }

  .ea-nav-left {
    grid-area: left;
    justify-self: end;
    gap: var(--ea-nav-gap);
    margin-right: var(--ea-nav-gap);
  }

  .ea-nav-right {
    grid-area: right;
    justify-self: start;
    gap: var(--ea-nav-gap);
    margin-left: var(--ea-nav-gap);
  }

  .ea-nav-cta {
    grid-area: right;
  }

  .ea-nav-link {
    font-size: clamp(12.5px, 13.5 * var(--ea-nav-u), 14.5px);
  }
}

@media (min-width: 1024px) {
  .ea-nav {
    --ea-nav-gap: clamp(28px, 52 * var(--ea-nav-u), 68px);
  }
}

@media (min-width: 1280px) {
  .ea-nav-status {
    grid-area: left;
    justify-self: start;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: var(--color-ea-muted);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    white-space: nowrap;
  }
}

.ea-cta {
  --ea-cta-mark: 36px;
}

.ea-cta-compact {
  --ea-cta-mark: 32px;
}

.ea-cta-mark {
  position: relative;
  display: grid;
  place-items: center;
  width: var(--ea-cta-mark);
  height: var(--ea-cta-mark);
  overflow: hidden;
  border-radius: 50%;
  background: var(--color-ea-accent);
  color: var(--color-ea-page);
  will-change: transform;
  backface-visibility: hidden;
  transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
}

.ea-cta-arrow {
  position: absolute;
  width: 44%;
  height: 44%;
  will-change: transform;
  backface-visibility: hidden;
  transition: transform 0.46s cubic-bezier(0.22, 1, 0.36, 1);
}

.ea-cta-arrow-in {
  transform: translateX(-160%);
}

.ea-cta-diagonal .ea-cta-arrow-in {
  transform: translate(-160%, 160%);
}

@media (hover: hover) {
  .ea-cta:not(:disabled):hover .ea-cta-mark {
    transform: scale(1.06);
  }

  .ea-cta:not(:disabled):hover .ea-cta-arrow-out {
    transform: translateX(160%);
  }

  .ea-cta-diagonal:not(:disabled):hover .ea-cta-arrow-out {
    transform: translate(160%, -160%);
  }

  .ea-cta:not(:disabled):hover .ea-cta-arrow-in {
    transform: translate(0, 0);
  }
}

.ea-stage {
  padding-block: 12px 44px;
}

.ea-canvas {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas:
    'figure'
    'intro'
    'pad'
    'book';
  row-gap: 40px;
}

.ea-canvas[data-has-socials='true'] {
  grid-template-areas:
    'figure'
    'intro'
    'pad'
    'book'
    'socials';
}

.ea-figure {
  grid-area: figure;
  position: relative;
  container-type: inline-size;
}

.ea-layer {
  display: contents;
}

.ea-ink-first,
.ea-ink-last {
  color: var(--color-ea-accent);
  filter: url(#ea-ink-outline);
}

.ea-ink-last {
  color: var(--color-ea-ink);
}

.ea-portrait-lit {
  filter: url(#ea-portrait-rim);
}

.ea-ink-portrait {
  filter: url(#ea-ink-duotone) drop-shadow(0 0 1px rgb(246 244 240 / 0.85));
}

.ea-name {
  position: relative;
  display: flex;
  flex-direction: column;
  line-height: 0.82;
}

.ea-name-first,
.ea-name-last {
  letter-spacing: 0.02em;
}

.ea-name {
  --ea-mask-top: 0.015em;
  --ea-mask-bottom: 0.015em;
}

.ea-letter-mask {
  clip-path: inset(var(--ea-mask-top) -0.25em var(--ea-mask-bottom) -0.25em);
}

.ea-name-first {
  font-size: 21.8cqw;
  margin-left: -0.039em;
}

.ea-name-last {
  align-self: flex-end;
  font-size: 22.8cqw;
  margin-right: -0.05em;
}

.ea-figure::after {
  content: '';
  display: block;
  width: 68cqw;
  height: 66cqw;
  margin: 4cqw 0 0 auto;
  border-radius: 10px 10px 0 0;
  background: var(--color-ea-paper);
}

.ea-portrait {
  position: absolute;
  z-index: 1;
  top: 11cqw;
  left: 4cqw;
  height: calc(100% - 11cqw);
  aspect-ratio: 1188 / 1628;
  width: auto;
  max-width: none;
  overflow: hidden;
}

.ea-portrait-img {
  position: relative;
  z-index: 2;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: bottom center;
  pointer-events: none;
}

.ea-elbow-plinth {
  position: absolute;
  z-index: 1;
  left: 13%;
  width: 33%;
  top: 79.9%;
  bottom: 0;
  display: flex;
  flex-direction: column;
  container-type: inline-size;
  pointer-events: none;
}

.ea-elbow-plinth-top {
  position: relative;
  height: 8cqw;
  min-height: 9px;
  border-top: 1px solid rgb(23 20 18 / 0.22);
  border-left: 1px solid rgb(23 20 18 / 0.22);
  border-top-left-radius: 3px;
  background: linear-gradient(to bottom, #e5ddd0, #efe9df 75%, #e2d8c7);
  overflow: hidden;
}

.ea-elbow-contact-shadow {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse 64% 110% at 46% 35%, rgb(23 20 18 / 0.34), rgb(23 20 18 / 0.12) 48%, transparent 82%);
}

.ea-elbow-plinth-rule {
  height: 2px;
  background: linear-gradient(to right, var(--color-ea-accent) 0%, var(--color-ea-accent) 72%, rgb(255 72 41 / 0.45) 100%);
}

.ea-elbow-plinth-face {
  position: relative;
  flex: 1;
  border-left: 1px solid rgb(23 20 18 / 0.2);
  background:
    linear-gradient(to bottom, rgb(23 20 18 / 0.08), transparent 22%),
    linear-gradient(180deg, #efe9df 0%, #e7dfd1 65%, #f6f4f0 100%);
  box-shadow: -10px 12px 24px -16px rgb(23 20 18 / 0.22);
  overflow: hidden;
}

.ea-elbow-plinth-spine {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 8cqw;
  border-right: 1px solid rgb(23 20 18 / 0.1);
  background: rgb(23 20 18 / 0.045);
}

.ea-elbow-plinth-meta {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2.5cqw;
  padding: 6.5cqw 8cqw 0 13cqw;
  font-family: var(--font-ea-mono);
  color: var(--color-ea-ink);
  opacity: 0.72;
}

.ea-elbow-plinth-cross {
  color: var(--color-ea-accent);
  font-size: 7.5cqw;
  line-height: 1;
}

.ea-elbow-plinth-code {
  font-size: 5cqw;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  white-space: nowrap;
}

.ea-elbow-plinth-num {
  font-size: 4.5cqw;
  color: var(--color-ea-muted);
  letter-spacing: 0.14em;
}

.ea-elbow-plinth-ink .ea-elbow-plinth-top {
  border-color: rgb(255 72 41 / 0.65);
  background: linear-gradient(to bottom, #26211e, #171412);
}

.ea-elbow-plinth-ink .ea-elbow-contact-shadow {
  background: radial-gradient(ellipse 64% 110% at 46% 35%, rgb(0 0 0 / 0.65), transparent 80%);
}

.ea-elbow-plinth-ink .ea-elbow-plinth-face {
  border-color: rgb(246 244 240 / 0.22);
  background: linear-gradient(180deg, #171412 0%, #211c19 72%, #171412 100%);
}

.ea-elbow-plinth-ink .ea-elbow-plinth-spine {
  border-color: rgb(246 244 240 / 0.12);
  background: rgb(246 244 240 / 0.05);
}

.ea-elbow-plinth-ink .ea-elbow-plinth-meta {
  color: var(--color-ea-page);
  opacity: 0.88;
}

.ea-elbow-plinth-ink .ea-elbow-plinth-num {
  color: rgb(246 244 240 / 0.6);
}

.ea-intro {
  grid-area: intro;
}

.ea-intro-roles {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4em;
  font-size: 28px;
  line-height: 1.14;
  letter-spacing: -0.015em;
  margin-bottom: 18px;
}

.ea-intro-headline {
  font-size: 24px;
  line-height: 1.14;
  letter-spacing: -0.01em;
  margin-bottom: 20px;
}

.ea-intro-rule {
  width: 52px;
  height: 2px;
  margin-bottom: 20px;
}

.ea-intro-description {
  max-width: 260px;
  font-size: 15px;
  line-height: 1.55;
  margin-bottom: 16px;
}

.ea-book {
  grid-area: book;
}

.ea-book-frame {
  position: relative;
  aspect-ratio: 324 / 207;
  border-radius: 10px;
  background: var(--color-ea-paper);
  container-type: size;
}

.ea-book-caption {
  margin-top: 12px;
}

.ea-socials {
  grid-area: socials;
}

@media (min-width: 640px) {
  .ea-canvas {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-areas:
      'figure figure'
      'intro book'
      'pad pad';
    column-gap: 32px;
  }

  .ea-canvas[data-has-socials='true'] {
    grid-template-areas:
      'figure figure'
      'intro book'
      'pad pad'
      'socials socials';
  }

  .ea-figure::after {
    height: 52cqw;
  }
}

.ea-pad {
  grid-area: pad;
  position: relative;
}

.ea-pad-inner {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 360px;
}

.ea-letter-sheet,
.ea-letter-envelope-view {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
}

.ea-letter-sheet {
  padding: 24px 22px 18px;
  border-radius: 4px;
  background: #fbf9f5;
  box-shadow: 0 18px 40px -18px rgb(23 20 18 / 0.45);
}

.ea-letter-eyebrow {
  padding-right: 64px;
  color: var(--color-ea-muted);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.24em;
  text-transform: uppercase;
}

.ea-letter-stamp {
  position: absolute;
  top: 14px;
  right: 14px;
  display: grid;
  place-items: center;
  width: 76px;
  height: 76px;
  padding: 0 0 0 0.16em;
  border: 2px solid var(--color-ea-accent);
  border-radius: 50%;
  color: var(--color-ea-accent);
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1.3;
  text-align: center;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  transform: rotate(12deg);
  opacity: 0.35;
  transition:
    transform 0.45s cubic-bezier(0.16, 1, 0.3, 1),
    background-color 0.3s,
    color 0.3s,
    opacity 0.4s;
}

.ea-letter-stamp.is-ready {
  opacity: 1;
}

.ea-letter-stamp.is-pressed {
  background: var(--color-ea-accent);
  color: var(--color-ea-page);
  transform: rotate(0deg) scale(0.86);
}

.ea-letter-greeting {
  display: block;
  margin-top: 20px;
  color: var(--color-ea-ink);
  font-family: var(--font-ea-mono);
  font-size: 17px;
}

.ea-letter-field {
  flex: 1;
  width: 100%;
  min-height: 84px;
  margin-top: 4px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-ea-ink);
  caret-color: var(--color-ea-accent);
  font-family: var(--font-ea-mono);
  font-size: 17px;
  line-height: 1.65;
  resize: none;
  outline: none;
}

.ea-letter-read {
  white-space: pre-wrap;
}

.ea-letter-caret {
  display: inline-block;
  width: 0.55em;
  height: 1.1em;
  margin-left: 2px;
  background: var(--color-ea-accent);
  vertical-align: -0.2em;
  animation: ea-caret 1s steps(2, jump-none) infinite;
}

@keyframes ea-caret {
  50% {
    opacity: 0;
  }
}

.ea-letter-meta {
  margin-top: auto;
  color: var(--color-ea-muted);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.ea-letter-envelope-view {
  align-items: center;
  justify-content: center;
  gap: 18px;
  text-align: center;
}

.ea-letter-envelope-view .ea-letter-eyebrow {
  padding-right: 0;
}

.ea-envelope {
  position: relative;
  display: block;
  width: min(100%, 320px);
  aspect-ratio: 1.62;
  border-radius: 6px;
  background: #e6dccb;
  box-shadow:
    0 22px 40px -22px rgb(23 20 18 / 0.55),
    0 2px 6px -2px rgb(23 20 18 / 0.18);
  container-type: inline-size;
  perspective: 900px;
}

.ea-envelope > span {
  position: absolute;
}

.ea-envelope-letter {
  inset: 6% 7% auto;
  height: 86%;
  border-radius: 3px;
  background:
    repeating-linear-gradient(to bottom, transparent 0 9cqw, rgb(23 20 18 / 0.22) 9cqw 9.6cqw) 12% 22% / 62% 40%
      no-repeat,
    #fbf9f5;
  box-shadow: 0 2px 6px rgb(23 20 18 / 0.15);
}

.ea-envelope-side {
  inset: 0;
  border-radius: 6px;
  background: #ece3d4;
}

.ea-envelope-left {
  clip-path: polygon(0 0, 52% 56%, 0 100%);
}

.ea-envelope-right {
  clip-path: polygon(100% 0, 48% 56%, 100% 100%);
}

.ea-envelope-bottom {
  inset: 0;
  border-radius: 6px;
  background: #f4eee4;
  clip-path: polygon(0 100%, 50% 47%, 100% 100%);
}

.ea-envelope-flap {
  inset: 0 0 auto;
  height: 60%;
  filter: drop-shadow(0 3px 3px rgb(23 20 18 / 0.18));
  transform-origin: top center;
}

.ea-envelope-flap-shape {
  position: absolute;
  inset: 0;
  border-radius: 6px 6px 0 0;
  background: linear-gradient(to bottom, #ddd0bb, #e3d7c4);
  clip-path: polygon(0 0, 100% 0, 50% 100%);
}

.ea-wax-seal {
  top: 60%;
  left: 50%;
  display: grid;
  place-items: center;
  width: 17cqw;
  aspect-ratio: 1;
  margin: -8.5cqw 0 0 -8.5cqw;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #ff7457, var(--color-ea-accent) 55%, #c9361c);
  box-shadow:
    0 3px 6px rgb(23 20 18 / 0.3),
    inset 0 0 0 0.9cqw rgb(255 255 255 / 0.16);
  color: rgb(246 244 240 / 0.9);
  font-size: 7.5cqw;
  font-weight: 900;
  line-height: 1;
}

.ea-postmark {
  right: 7%;
  bottom: 9%;
  display: grid;
  place-items: center;
  align-content: center;
  width: 23cqw;
  aspect-ratio: 1;
  border: 0.5cqw solid var(--color-ea-accent);
  border-radius: 50%;
  color: var(--color-ea-accent);
  font-size: 2.6cqw;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  opacity: 0.88;
}

.ea-postmark::before {
  content: '';
  position: absolute;
  inset: 7%;
  border: 0.25cqw solid currentColor;
  border-radius: 50%;
}

.ea-postmark::after {
  content: '';
  position: absolute;
  top: 30%;
  right: 100%;
  width: 26cqw;
  height: 40%;
  background: repeating-linear-gradient(to bottom, currentColor 0 0.4cqw, transparent 0.4cqw 2.2cqw);
  opacity: 0.7;
}

.ea-envelope-signature {
  left: 8%;
  bottom: 9%;
  width: 23cqw;
  aspect-ratio: 517 / 385;
  transform-origin: center;
  pointer-events: none;
}

.ea-envelope-signature > img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  opacity: 0.9;
}

.ea-postmark-date {
  font-family: var(--font-ea-mono);
  font-weight: 400;
  letter-spacing: 0.04em;
}

@media (min-width: 1024px) and (min-aspect-ratio: 5/4) {
  .ea-hero {
    display: grid;
    grid-template-rows: auto 1fr;
    z-index: 10;
    overflow-x: clip;
    overflow-y: visible;
  }

  .ea-stage {
    position: relative;
    min-height: calc(var(--ea-w) * 640 / 1600 + 40px);
    padding: 0;
  }

  .ea-canvas {
    --ea-u: max(min(100cqw / 1280, (100cqh - 40px) / 640), 100cqw / 1600);
    --ea-slack: max(0px, 100cqh - 700 * var(--ea-u));
    --ea-head: calc(52 * var(--ea-u));
    --ea-portrait-max: max(738 * var(--ea-u), 640px);
    --ea-portrait-left: max(100cqw - 1015 * var(--ea-u), 265px);
    --ea-top: max(10 * var(--ea-u) + var(--ea-slack) * 0.15, 100cqh - var(--ea-portrait-max) - var(--ea-head));
    --ea-portrait-h: min(100cqh - var(--ea-top) - var(--ea-head), var(--ea-portrait-max));
    --ea-last-top: calc(var(--ea-top) + 236 * var(--ea-u));
    --ea-last-base: calc(var(--ea-top) + 400 * var(--ea-u));
    position: absolute;
    inset: 0;
    display: block;
    container-type: size;
  }

  .ea-figure {
    display: contents;
  }

  .ea-layer {
    position: absolute;
    inset: 0;
    display: block;
    pointer-events: none;
  }

  .ea-layer-name {
    z-index: 0;
  }

  .ea-layer-portrait {
    z-index: 2;
  }

  .ea-layer-base {
    --ea-spot: radial-gradient(
      circle var(--ea-spot-r, 0px) at var(--ea-spot-x, 0px) var(--ea-spot-y, 0px),
      transparent calc(var(--ea-spot-r, 0px) - 1px),
      #000 calc(var(--ea-spot-r, 0px) + 1px)
    );
    mask-image: var(--ea-spot);
    -webkit-mask-image: var(--ea-spot);
  }

  .ea-layer-ink {
    --ea-spot: radial-gradient(
      circle var(--ea-spot-r, 0px) at var(--ea-spot-x, 0px) var(--ea-spot-y, 0px),
      #000 calc(var(--ea-spot-r, 0px) + 1px),
      transparent calc(var(--ea-spot-r, 0px) + 2px)
    );
    mask-image: var(--ea-spot);
    -webkit-mask-image: var(--ea-spot);
  }

  .ea-name {
    --ea-mask-top: 0.115em;
    --ea-mask-bottom: 0.115em;
    position: static;
    display: block;
    line-height: 1;
  }

  .ea-name-first,
  .ea-name-last {
    position: absolute;
    white-space: nowrap;
  }

  .ea-name-first {
    top: calc(var(--ea-top) + 22 * var(--ea-u) - 0.136em);
    left: -0.039em;
    margin: 0;
    font-size: calc(210 * var(--ea-u));
  }

  .ea-name-last {
    top: calc(var(--ea-last-top) - 0.136em);
    right: -0.05em;
    margin: 0;
    font-size: calc(225 * var(--ea-u));
  }

  .ea-figure::after {
    display: none;
  }

  .ea-pad {
    position: absolute;
    z-index: 1;
    top: max(var(--ea-last-base) + 18 * var(--ea-u), 100% - 265 * var(--ea-u));
    bottom: calc(-86 * var(--ea-u));
    left: calc(620 * var(--ea-u));
    width: calc(100% - 620 * var(--ea-u));
    height: auto;
  }

  .ea-pad-inner {
    min-height: 0;
    padding: calc(14 * var(--ea-u)) calc(18 * var(--ea-u)) 0
      max(
        130 * var(--ea-u),
        var(--ea-portrait-left) + var(--ea-portrait-h) * 1188 / 1628 - 620 * var(--ea-u) + 14px + 20 * var(--ea-u)
      );
  }

  .ea-letter-sheet {
    padding: calc(24 * var(--ea-u)) calc(26 * var(--ea-u)) calc(22 * var(--ea-u));
    border-radius: 6px;
    box-shadow:
      0 24px 48px -20px rgb(23 20 18 / 0.42),
      0 4px 12px -4px rgb(23 20 18 / 0.14);
  }

  .ea-letter-envelope-view {
    justify-content: flex-end;
    padding-bottom: calc(14 * var(--ea-u));
  }

  .ea-letter-eyebrow,
  .ea-letter-meta {
    font-size: max(10px, 11 * var(--ea-u));
  }

  .ea-letter-stamp {
    top: calc(16 * var(--ea-u));
    right: calc(18 * var(--ea-u));
    width: max(64px, 78 * var(--ea-u));
    height: max(64px, 78 * var(--ea-u));
    font-size: max(9px, 10.5 * var(--ea-u));
  }

  .ea-letter-greeting {
    margin-top: calc(22 * var(--ea-u));
    font-size: max(14px, 17 * var(--ea-u));
  }

  .ea-letter-field {
    min-height: 0;
    font-size: max(14px, 16.5 * var(--ea-u));
  }

  .ea-envelope {
    width: min(100%, 330 * var(--ea-u));
  }

  .ea-portrait {
    z-index: 2;
    top: calc(100% - var(--ea-portrait-h));
    left: var(--ea-portrait-left);
    height: var(--ea-portrait-h);
    aspect-ratio: 1188 / 1628;
    width: auto;
  }

  .ea-intro {
    position: absolute;
    z-index: 3;
    top: calc(var(--ea-last-top) + 32 * var(--ea-u));
    left: 0;
    width: calc(292 * var(--ea-u));
  }

  .ea-intro-roles {
    gap: 0.35em 0.45em;
    font-size: max(22px, 28 * var(--ea-u));
    line-height: 1.12;
    letter-spacing: -0.015em;
    margin-bottom: calc(18 * var(--ea-u));
  }

  .ea-intro-headline {
    font-size: max(19px, 25 * var(--ea-u));
    line-height: 1.12;
    margin-bottom: calc(20 * var(--ea-u));
  }

  .ea-intro-rule {
    width: calc(52 * var(--ea-u));
    margin-bottom: calc(20 * var(--ea-u));
  }

  .ea-intro-description {
    max-width: calc(245 * var(--ea-u));
    font-size: max(14px, 15 * var(--ea-u));
    line-height: 1.55;
    text-wrap: pretty;
    margin-bottom: calc(16 * var(--ea-u));
  }

  .ea-book {
    position: absolute;
    z-index: 1;
    top: var(--ea-top);
    right: 0;
    width: calc(344 * var(--ea-u));
  }

  .ea-book-frame {
    border-radius: calc(12 * var(--ea-u));
    height: calc(196 * var(--ea-u));
    aspect-ratio: auto;
  }

  .ea-book-caption {
    gap: calc(10 * var(--ea-u));
    margin-top: calc(8 * var(--ea-u));
  }

  .ea-book-label {
    font-size: max(12px, 14 * var(--ea-u));
  }

  .ea-book-topics {
    font-size: max(11px, 12.5 * var(--ea-u));
  }

  .ea-socials {
    position: absolute;
    z-index: 3;
    font-size: max(13px, 13 * var(--ea-u));
    top: max(var(--ea-last-top) + 32 * var(--ea-u) + max(255 * var(--ea-u), 235px), 100% - 70 * var(--ea-u) - 40px);
    left: 0;
  }
}

.ea-link {
  position: relative;
}

.ea-book-arrow .ea-cta-mark {
  --ea-cta-mark: clamp(22px, 28 * var(--ea-u, 1px), 28px);
}

@media (hover: hover) {
  .ea-link::after {
    content: '';
    position: absolute;
    inset-inline: 0;
    bottom: calc(50% - 0.95em);
    height: 1px;
    background: currentColor;
    transform: scaleX(0);
    transform-origin: right;
    will-change: transform;
    backface-visibility: hidden;
    transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .ea-link:hover::after {
    transform: scaleX(1);
    transform-origin: left;
  }

  .ea-book:hover .ea-book-arrow .ea-cta-arrow-out {
    transform: translate(160%, -160%);
  }

  .ea-book:hover .ea-book-arrow .ea-cta-arrow-in {
    transform: translate(0, 0);
  }
}

.ea-splash-name {
  width: min(88vw, 130svh);
  max-height: 70%;
  height: auto;
  overflow: visible;
}

@media (prefers-reduced-motion: reduce) {
  .ea-splash {
    display: none;
  }
}


.ea-book-slot {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  transform-style: preserve-3d;
}

.ea-book-stage {
  position: absolute;
  inset: 0;
  text-align: left;
  display: grid;
  place-items: center;
  perspective: 900px;
}

.ea-book-shadow {
  position: absolute;
  bottom: 9cqh;
  width: 46cqh;
  height: 7cqh;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgb(23 20 18 / 0.35), transparent);
  filter: blur(4px);
}

.ea-book-3d {
  --ea-book-depth: 9cqh;
  position: relative;
  display: block;
  height: 74cqh;
  aspect-ratio: 0.72;
  transform-style: preserve-3d;
}

.ea-book-3d > span {
  position: absolute;
}

.ea-book-back {
  display: block;
  inset: 0;
  border-radius: 2px 5px 5px 2px;
  background: color-mix(in srgb, var(--ea-cover, #171412) 78%, black);
  transform: translateZ(calc(var(--ea-book-depth) / -2));
}

.ea-book-edge {
  display: block;
  top: 2%;
  right: 0;
  width: var(--ea-book-depth);
  height: 96%;
  background: repeating-linear-gradient(to right, #f3eee6 0 1.5px, #ddd5c8 1.5px 2.5px);
  transform: translateX(50%) rotateY(90deg);
}

.ea-book-spine {
  top: 0;
  left: 0;
  width: var(--ea-book-depth);
  height: 100%;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: var(--ea-spine, var(--color-ea-accent));
  transform: translateX(-50%) rotateY(-90deg);
}

.ea-book-spine > span {
  color: var(--ea-cover-type, var(--color-ea-ink));
  font-size: 3.4cqh;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  transform: rotate(90deg);
}

.ea-book-page {
  inset: 2% 3% 2% 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2.5cqh;
  padding: 0 10% 0 14%;
  background: linear-gradient(to right, rgb(23 20 18 / 0.12), transparent 14%), #fbf9f5;
  transform: translateZ(calc(var(--ea-book-depth) / 2 - 2px));
}

.ea-book-page-chapter {
  color: var(--color-ea-accent);
  font-size: 3cqh;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.ea-book-page-text {
  color: #2a2522;
  font-size: 3.8cqh;
  line-height: 1.5;
}

.ea-book-folio {
  position: absolute;
  bottom: 6%;
  left: 0;
  right: 0;
  color: var(--color-ea-muted);
  font-size: 3cqh;
  text-align: center;
}

.ea-book-hinge {
  inset: 0;
  transform: translateZ(calc(var(--ea-book-depth) / 2));
  transform-style: preserve-3d;
}

.ea-book-cover {
  position: absolute;
  inset: 0;
  transform-origin: left center;
  transform-style: preserve-3d;
}

.ea-book-cover-front,
.ea-book-cover-inside {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  backface-visibility: hidden;
}

.ea-book-cover-front {
  justify-content: space-between;
  padding: 11% 10% 9%;
  border-radius: 2px 5px 5px 2px;
  overflow: hidden;
  background: var(--ea-cover, var(--color-ea-ink));
  color: var(--ea-cover-type, var(--color-ea-page));
  box-shadow: inset 3px 0 0 rgb(255 255 255 / 0.25);
}

.ea-book-cover-inside {
  justify-content: center;
  gap: 2.5cqh;
  padding: 0 12%;
  border-radius: 5px 2px 2px 5px;
  background: linear-gradient(to left, rgb(23 20 18 / 0.12), transparent 14%), #fbf9f5;
  transform: rotateY(180deg);
}

.ea-book-inside-title {
  color: var(--color-ea-ink);
  font-size: 8cqh;
  font-weight: 900;
  line-height: 0.95;
  letter-spacing: -0.02em;
  text-transform: uppercase;
}

.ea-book-title {
  font-size: 9.6cqh;
  font-weight: 900;
  line-height: 0.92;
  letter-spacing: -0.02em;
  text-transform: uppercase;
}

.ea-book-byline {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  font-size: 2.8cqh;
  font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.ea-book-art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: inherit;
}

.ea-book-title,
.ea-book-byline {
  position: relative;
}

@media (prefers-reduced-motion: reduce) {
  .ea-letter-caret {
    animation: none;
  }
}
`

export const EditorialHero = ({
  brand = { name: '', href: '#' },
  navLinks = { left: [], right: [] },
  navCta,
  navStatus = { label: '', detail: '' },
  name = { first: '', last: '' },
  intro = { roles: [], headline: [], description: '' },
  portrait,
  books = [],
  bookCard = { href: '#', open: 'Open', close: 'Close', folio: '01' },
  letter,
  socialLinks = [],
  motion,
  splash,
  reducedMotion,
  className
}: EditorialHeroProps) => {
  const value: HeroContextValue = {
    BRAND: brand,
    NAV_LINKS: navLinks,
    NAV_CTA: navCta,
    NAV_STATUS: navStatus,
    NAME: name,
    INTRO: intro,
    IMAGES: { portrait },
    BOOKS: books,
    BOOK_CARD: bookCard,
    LETTER: letter ?? EMPTY_LETTER,
    SOCIAL_LINKS: socialLinks,
    MOTION: {
      ...DEFAULT_MOTION,
      ...motion,
      delays: { ...DEFAULT_MOTION.delays, ...motion?.delays },
      depth: { ...DEFAULT_MOTION.depth, ...motion?.depth },
      letter: { ...DEFAULT_MOTION.letter, ...motion?.letter },
      spotlight: { ...DEFAULT_MOTION.spotlight, ...motion?.spotlight },
      cursor: { ...DEFAULT_MOTION.cursor, ...motion?.cursor }
    },
    SPLASH: { ...DEFAULT_SPLASH, ...splash },
    REDUCED: reducedMotion
  }

  return (
    <HeroContext.Provider value={value}>
      <LazyMotion features={domAnimation}>
        <style>{BLOCK_CSS}</style>
        <div data-slot='editorial-hero' className={cn('bg-ea-page', className)} style={FILL}>
          <HeroSection />
        </div>
      </LazyMotion>
    </HeroContext.Provider>
  )
}

export default EditorialHero
