'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { ArrowUpIcon } from 'lucide-react'
import { AnimatePresence, m, useReducedMotion, useScroll, useSpring } from 'motion/react'

type NavSectionId = 'top' | 'work' | 'toolkit' | 'contact'

const NAV_ITEMS: Array<{ id: NavSectionId; label: string; href: string }> = [
  { id: 'top', label: 'Profile', href: '#top' },
  { id: 'work', label: 'Work', href: '#work' },
  { id: 'toolkit', label: 'Instruments', href: '#toolkit' },
  { id: 'contact', label: 'Contact', href: '#contact' }
]

const DOCK_SPRING = { type: 'spring' as const, stiffness: 380, damping: 28, mass: 0.68 }
const PILL_SPRING = { type: 'spring' as const, stiffness: 480, damping: 32, mass: 0.58 }
const PROGRESS_SPRING = { stiffness: 340, damping: 36, restDelta: 0.0005 }

const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4)

export const SmoothScrollNav = () => {
  const reduceMotion = useReducedMotion()
  const lenisRef = useRef<Lenis | null>(null)
  const [scrolledPastHero, setScrolledPastHero] = useState(false)
  const [activeSection, setActiveSection] = useState<NavSectionId>('top')

  const sectionOffsetsRef = useRef<Array<{ id: NavSectionId; top: number }>>([])
  const scrolledRef = useRef(false)
  const activeRef = useRef<NavSectionId>('top')

  const { scrollYProgress } = useScroll()
  const smoothProgress = useSpring(scrollYProgress, PROGRESS_SPRING)

  const measureSections = useCallback(() => {
    const scrollY = window.scrollY
    const measured: Array<{ id: NavSectionId; top: number }> = []
    for (const item of NAV_ITEMS) {
      if (item.id === 'top') continue
      const el = document.getElementById(item.id)
      if (!el) continue
      measured.push({ id: item.id, top: el.getBoundingClientRect().top + scrollY })
    }
    sectionOffsetsRef.current = measured
  }, [])

  const syncScrollState = useCallback(() => {
    const scrollY = window.scrollY
    const trigger = Math.min(460, Math.max(240, window.innerHeight * 0.42))
    const nextScrolled = scrollY > trigger
    if (nextScrolled !== scrolledRef.current) {
      scrolledRef.current = nextScrolled
      setScrolledPastHero(nextScrolled)
    }

    if (sectionOffsetsRef.current.length === 0) {
      measureSections()
    }

    const probe = scrollY + window.innerHeight * 0.34
    let current: NavSectionId = 'top'
    for (const section of sectionOffsetsRef.current) {
      if (probe >= section.top) {
        current = section.id
      }
    }

    if (current !== activeRef.current) {
      activeRef.current = current
      setActiveSection(current)
    }
  }, [measureSections])

  useEffect(() => {
    measureSections()
    syncScrollState()

    const docObserver = new ResizeObserver(() => {
      measureSections()
      syncScrollState()
    })
    docObserver.observe(document.body)

    if (reduceMotion) {
      const onScroll = () => syncScrollState()
      const onResize = () => {
        measureSections()
        syncScrollState()
      }
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onResize, { passive: true })
      return () => {
        docObserver.disconnect()
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', onResize)
      }
    }

    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.095,
      smoothWheel: true,
      wheelMultiplier: 0.96,
      touchMultiplier: 1.35,
      anchors: false
    })
    lenisRef.current = lenis

    const checkOverflowLock = () => {
      const docLocked = document.documentElement.style.overflow === 'hidden'
      const bodyLocked = document.body.style.overflow === 'hidden'
      if (docLocked || bodyLocked) {
        lenis.stop()
      } else {
        lenis.start()
      }
    }
    checkOverflowLock()

    const lockObserver = new MutationObserver(checkOverflowLock)
    lockObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })
    lockObserver.observe(document.body, { attributes: true, attributeFilter: ['style'] })

    lenis.on('scroll', syncScrollState)

    let rafId = 0
    const onFrame = (time: number) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(onFrame)
    }
    rafId = window.requestAnimationFrame(onFrame)

    const onResize = () => {
      lenis.resize()
      measureSections()
      syncScrollState()
    }
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      docObserver.disconnect()
      lockObserver.disconnect()
      lenis.destroy()
      lenisRef.current = null
    }
  }, [measureSections, reduceMotion, syncScrollState])

  const scrollToTarget = useCallback(
    (hash: string) => {
      const id = hash.replace(/^#/, '') || 'top'
      const target = id === 'top' ? 0 : document.getElementById(id)
      if (target === null) return

      if (lenisRef.current && !reduceMotion) {
        const lenis = lenisRef.current
        const runScroll = () => {
          lenis.start()
          lenis.scrollTo(target, {
            offset: id === 'top' ? 0 : -14,
            duration: 1.05,
            easing: easeOutQuart
          })
        }
        if (document.body.style.overflow === 'hidden') {
          window.requestAnimationFrame(runScroll)
        } else {
          runScroll()
        }
      } else if (typeof target === 'number') {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
      } else {
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
      }

      if (window.location.hash !== `#${id}`) {
        window.history.replaceState(null, '', id === 'top' ? '#top' : `#${id}`)
      }
    },
    [reduceMotion]
  )

  useEffect(() => {
    const handleAnchorClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }

      const target = event.target as HTMLElement | null
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null
      if (!anchor || anchor.hasAttribute('data-no-smooth')) return

      const href = anchor.getAttribute('href')
      if (!href || href === '#') return

      const id = href.slice(1)
      if (id !== 'top' && !document.getElementById(id)) return

      event.preventDefault()
      scrollToTarget(href)
    }

    document.addEventListener('click', handleAnchorClick)
    return () => document.removeEventListener('click', handleAnchorClick)
  }, [scrollToTarget])

  return (
    <>
      {/* Hardware-composited top scroll progress hairline */}
      <m.div
        aria-hidden
        className='pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] origin-left bg-[#ff4829]'
        style={{
          scaleX: reduceMotion ? scrollYProgress : smoothProgress,
          opacity: scrolledPastHero ? 1 : 0,
          transition: 'opacity 220ms ease',
          willChange: 'transform, opacity'
        }}
      />

      {/* Floating smooth navigation dock when scrolled past hero */}
      <AnimatePresence>
        {scrolledPastHero && (
          <div className='pointer-events-none fixed inset-x-0 top-3.5 z-40 flex justify-center px-3 sm:top-5'>
            <m.nav
              aria-label='Section navigation'
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -18, scale: 0.96 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.96 }}
              transition={reduceMotion ? { duration: 0.15 } : DOCK_SPRING}
              style={{ willChange: 'transform, opacity' }}
              className='pointer-events-auto flex max-w-full items-center gap-1 rounded-full border border-[#171412]/12 bg-[#fbf9f5]/90 p-1.5 shadow-[0_18px_44px_-16px_rgba(23,20,18,0.24)] backdrop-blur-xl sm:gap-1.5 sm:px-2'
            >
              {NAV_ITEMS.map(item => {
                const isActive = activeSection === item.id
                return (
                  <m.a
                    key={item.id}
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    whileHover={reduceMotion ? undefined : { y: -1 }}
                    whileTap={reduceMotion ? undefined : { scale: 0.95 }}
                    transition={PILL_SPRING}
                    className={`relative rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.08em] whitespace-nowrap uppercase transition-colors duration-200 sm:px-3.5 sm:text-[11.5px] ${
                      isActive ? 'text-[#fbf9f5]' : 'text-[#171412]/80 hover:text-[#171412]'
                    }`}
                  >
                    {isActive && (
                      <m.span
                        layoutId='ea-floating-nav-pill'
                        transition={reduceMotion ? { duration: 0 } : PILL_SPRING}
                        className='absolute inset-0 -z-10 rounded-full bg-[#171412]'
                        style={{ willChange: 'transform' }}
                      />
                    )}
                    <span className='relative z-10'>{item.label}</span>
                  </m.a>
                )
              })}

              <span aria-hidden className='mx-0.5 h-4 w-px bg-[#171412]/12' />

              <m.a
                href='#top'
                aria-label='Back to top'
                title='Back to top'
                whileHover={reduceMotion ? undefined : { scale: 1.08, y: -1 }}
                whileTap={reduceMotion ? undefined : { scale: 0.9 }}
                transition={PILL_SPRING}
                className='grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#ff4829] text-[#fbf9f5] transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4829]'
                style={{ willChange: 'transform' }}
              >
                <ArrowUpIcon className='h-3.5 w-3.5' strokeWidth={2.2} aria-hidden />
              </m.a>
            </m.nav>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}

export default SmoothScrollNav
