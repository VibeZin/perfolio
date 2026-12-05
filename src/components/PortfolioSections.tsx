import { useState } from 'react'
import type { FormEvent } from 'react'
import { CheckIcon, CopyIcon, MailIcon } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { InkButton } from './EditorialHero'
import { IconFolder } from './IconFolder'
import type { FolderIcon } from './IconFolder'
import { ShinyButton } from './ShinyButton'

const VIEWPORT = { once: true, amount: 0.16 } as const
const POP_SPRING = { type: 'spring' as const, stiffness: 360, damping: 24, mass: 0.68 }
const BOUNCE_SPRING = { type: 'spring' as const, stiffness: 520, damping: 18, mass: 0.6 }

const CONTAINER = 'mx-auto w-[min(calc(100vw-32px),1440px)] sm:w-[min(calc(100vw-48px),1440px)] lg:w-[min(calc(100vw-80px),1440px)]'

const INSTRUMENT_ICONS: FolderIcon[] = [
  {
    label: 'MUSE',
    href: 'https://www.meta.ai',
    background: 'linear-gradient(135deg, #0082fb, #0057d8)',
    node: (
      <svg viewBox='0 0 24 24' width='62%' height='62%' fill='none' stroke='#fff' strokeWidth='2.1' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
        <path d='M6.5 16.5c-2 0-3.5-1.6-3.5-4.1C3 9.3 5.2 7 7.6 7c2.1 0 3.6 1.8 4.4 3.5C12.8 8.8 14.3 7 16.4 7 18.8 7 21 9.3 21 12.4c0 2.5-1.5 4.1-3.5 4.1-1.9 0-3.3-1.4-5.5-5-2.2 3.6-3.6 5-5.5 5Z' />
      </svg>
    )
  },
  {
    label: 'Claude',
    href: 'https://claude.ai',
    background: 'linear-gradient(135deg, #e5835f, #cc613d)',
    node: (
      <svg viewBox='0 0 24 24' width='58%' height='58%' fill='none' stroke='#fbf9f5' strokeWidth='2.1' strokeLinecap='round' aria-hidden='true'>
        <path d='M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4M18.7 5.3 5.3 18.7M8.3 3.4l7.4 17.2M20.6 8.3 3.4 15.7' />
      </svg>
    )
  },
  {
    label: 'Gemini',
    href: 'https://gemini.google.com',
    background: 'linear-gradient(135deg, #1b6ef3, #4c8df6)',
    node: (
      <svg viewBox='0 0 24 24' width='58%' height='58%' fill='#fff' aria-hidden='true'>
        <path d='M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10Z' />
      </svg>
    )
  },
  {
    label: 'ChatGPT',
    href: 'https://chatgpt.com',
    background: 'linear-gradient(135deg, #182320, #0d1210)',
    node: (
      <svg viewBox='0 0 24 24' width='58%' height='58%' fill='#fff' aria-hidden='true'>
        <path d='M22.28 9.82a5.98 5.98 0 0 0-.51-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 4.98 4.18a5.98 5.98 0 0 0-4 2.9 6.05 6.05 0 0 0 .74 7.1 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.51 2.9 5.98 5.98 0 0 0 4.5 2.01 6.06 6.06 0 0 0 5.78-4.21 5.99 5.99 0 0 0 4-2.9 6.06 6.06 0 0 0-.74-7.07Zm-9.02 12.61a4.48 4.48 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.79.79 0 0 0 .4-.68v-6.74l2.02 1.17a.07.07 0 0 1 .04.05v5.58a4.5 4.5 0 0 1-4.5 4.5Zm-9.66-4.13a4.47 4.47 0 0 1-.54-3.01l.14.08 4.78 2.76a.78.78 0 0 0 .79 0l5.84-3.37v2.33a.08.08 0 0 1-.03.06L9.74 19.95a4.5 4.5 0 0 1-6.14-1.65ZM2.34 7.9a4.49 4.49 0 0 1 2.37-1.97V11.6a.77.77 0 0 0 .39.68l5.81 3.35-2.02 1.17a.08.08 0 0 1-.07 0L4.04 14.04A4.5 4.5 0 0 1 2.34 7.9Zm16.6 3.86-5.83-3.37 2.02-1.16a.08.08 0 0 1 .07 0l4.78 2.76a4.5 4.5 0 0 1-.67 8.11V12.44a.79.79 0 0 0-.37-.68Zm2.01-3.02-.14-.09-4.77-2.78a.78.78 0 0 0-.79 0L9.41 9.23V6.9a.07.07 0 0 1 .03-.06l4.78-2.76a4.5 4.5 0 0 1 6.73 4.66ZM8.31 12.86l-2.02-1.16a.08.08 0 0 1-.04-.06V6.06a4.5 4.5 0 0 1 7.38-3.45l-.14.08-4.78 2.76a.8.8 0 0 0-.4.68v6.73Zm1.1-2.37 2.6-1.5 2.6 1.5v3l-2.6 1.5-2.6-1.5v-3Z' />
      </svg>
    )
  },
  {
    label: 'Grok',
    href: 'https://grok.com',
    background: 'linear-gradient(135deg, #211f1d, #090808)',
    node: (
      <svg viewBox='0 0 24 24' width='56%' height='56%' fill='none' stroke='#fff' strokeWidth='2.1' strokeLinecap='round' aria-hidden='true'>
        <path d='M18.8 7.8A7.8 7.8 0 1 0 19.6 14M4.5 19.5 19.5 4.5' />
      </svg>
    )
  },
  {
    label: 'Kimi',
    href: 'https://www.kimi.com',
    background: 'linear-gradient(135deg, #1b2240, #0d1124)',
    node: (
      <svg viewBox='0 0 24 24' width='56%' height='56%' fill='none' aria-hidden='true'>
        <path d='M6.5 4.5v15M16.5 5l-7 7 7.5 7' stroke='#fff' strokeWidth='2.4' strokeLinecap='round' strokeLinejoin='round' />
        <circle cx='17.5' cy='5.5' r='1.8' fill='#7dd3fc' />
      </svg>
    )
  },
  {
    label: 'GLM',
    href: 'https://z.ai',
    background: 'linear-gradient(135deg, #2b42d6, #19289c)',
    node: (
      <svg viewBox='0 0 24 24' width='56%' height='56%' fill='none' stroke='#fff' strokeWidth='2.25' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
        <path d='M5 6.5h14l-14 11h14' />
        <circle cx='18.5' cy='6.5' r='1.3' fill='#fff' stroke='none' />
      </svg>
    )
  },
  {
    label: 'MiniMax',
    href: 'https://www.minimax.io',
    background: 'linear-gradient(135deg, #ff4f6d, #cf214c)',
    node: (
      <svg viewBox='0 0 24 24' width='60%' height='60%' fill='#fff' aria-hidden='true'>
        <rect x='3.5' y='9' width='2.6' height='8' rx='1.3' />
        <rect x='7.8' y='5.5' width='2.6' height='13' rx='1.3' />
        <rect x='12.1' y='8' width='2.6' height='10' rx='1.3' />
        <rect x='16.4' y='5.5' width='2.6' height='13' rx='1.3' />
      </svg>
    )
  }
]

const PLATFORM_ICONS: FolderIcon[] = [
  {
    label: 'Google AI Studio',
    href: 'https://aistudio.google.com',
    background: 'linear-gradient(135deg, #1d2d44, #0f172a)',
    node: (
      <svg viewBox='0 0 24 24' width='60%' height='60%' fill='none' aria-hidden='true'>
        <path d='m7.5 8.5-3.5 3.5 3.5 3.5M16.5 8.5l3.5 3.5-3.5 3.5' stroke='#93c5fd' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' />
        <path d='M12 7c.35 2.6 2.4 4.65 5 5-2.6.35-4.65 2.4-5 5-.35-2.6-2.4-4.65-5-5 2.6-.35 4.65-2.4 5-5Z' fill='#fff' />
      </svg>
    )
  },
  {
    label: 'Antigravity IDE',
    href: 'https://antigravity.google',
    background: 'linear-gradient(135deg, #25201d, #141110)',
    node: (
      <svg viewBox='0 0 24 24' width='58%' height='58%' fill='none' aria-hidden='true'>
        <path d='M12 4.2 5.4 18.8l6.6-3.2 6.6 3.2L12 4.2Z' stroke='#f6f4f0' strokeWidth='2' strokeLinejoin='round' />
        <circle cx='12' cy='10.8' r='1.7' fill='#ff4829' />
      </svg>
    )
  },
  {
    label: 'GitHub',
    href: 'https://github.com',
    background: 'linear-gradient(135deg, #24292f, #0d1117)',
    node: (
      <svg viewBox='0 0 24 24' width='56%' height='56%' fill='#fff' aria-hidden='true'>
        <path d='M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.73.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z' />
      </svg>
    )
  },
  {
    label: 'Vercel',
    href: 'https://vercel.com',
    background: 'linear-gradient(135deg, #211f1d, #050505)',
    node: (
      <svg viewBox='0 0 24 24' width='54%' height='54%' fill='#fff' aria-hidden='true'>
        <path d='M12 3.5 22 20.5H2L12 3.5Z' />
      </svg>
    )
  },
  {
    label: 'Firebase',
    href: 'https://firebase.google.com',
    background: 'linear-gradient(135deg, #2b211b, #171412)',
    node: (
      <svg viewBox='0 0 24 24' width='58%' height='58%' aria-hidden='true'>
        <path fill='#ffa000' d='M4.8 17.7 7.6 3.5c.1-.6.9-.8 1.2-.2l2.6 4.9 2.9-3.6c.4-.5 1.1-.3 1.3.3l3.6 12.8L12 21.8l-7.2-4.1Z' />
        <path fill='#ffca28' d='M4.8 17.7 12 10.6l7.2 7.1L12 21.8l-7.2-4.1Z' />
        <path fill='#ff6f00' d='M4.8 17.7 11.4 8.2 8.8 3.3c-.3-.6-1.1-.4-1.2.2L4.8 17.7Z' />
      </svg>
    )
  },
  {
    label: 'VS Code',
    href: 'https://code.visualstudio.com',
    background: 'linear-gradient(135deg, #13395d, #0a1f33)',
    node: (
      <svg viewBox='0 0 24 24' width='58%' height='58%' fill='none' aria-hidden='true'>
        <path
          fill='#22a7f2'
          d='M17.6 2.5 9.1 10.2 5 7.1 3.2 8v8l1.8.9 4.1-3.1 8.5 7.7 3.2-1.5V4l-3.2-1.5Zm-.4 5.1v8.8l-5.7-4.4 5.7-4.4Z'
        />
      </svg>
    )
  }
]

const CHANNELS = [
  {
    id: 'email',
    label: 'Email',
    href: 'mailto:shababahmedtazin2021@gmail.com',
    external: false
  },
  {
    id: 'github',
    label: 'GitHub',
    href: 'https://github.com/VibeZin',
    external: true
  },
  {
    id: 'instagram',
    label: 'Instagram',
    href: 'https://instagram.com/shababahmedtzn',
    external: true
  },
  {
    id: 'facebook',
    label: 'Facebook',
    href: 'https://facebook.com/shababahmedtzn',
    external: true
  }
] as const

type ChannelId = (typeof CHANNELS)[number]['id']

const ChannelLogo = ({ id }: { id: ChannelId }) => {
  if (id === 'email') {
    return <MailIcon className='h-[18px] w-[18px]' strokeWidth={1.85} aria-hidden />
  }

  if (id === 'github') {
    return (
      <svg viewBox='0 0 24 24' className='h-[18px] w-[18px]' fill='currentColor' aria-hidden>
        <path d='M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.73.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z' />
      </svg>
    )
  }

  if (id === 'instagram') {
    return (
      <svg
        viewBox='0 0 24 24'
        className='h-[18px] w-[18px]'
        fill='none'
        stroke='currentColor'
        strokeWidth='1.85'
        strokeLinecap='round'
        strokeLinejoin='round'
        aria-hidden
      >
        <rect x='2.5' y='2.5' width='19' height='19' rx='5.2' />
        <circle cx='12' cy='12' r='4.2' />
        <circle cx='17.4' cy='6.6' r='1' fill='currentColor' stroke='none' />
      </svg>
    )
  }

  return (
    <svg viewBox='0 0 24 24' className='h-[18px] w-[18px]' fill='currentColor' aria-hidden>
      <path d='M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z' />
    </svg>
  )
}

export const PortfolioSections = () => {
  const [composerOpen, setComposerOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [senderName, setSenderName] = useState('')
  const [senderEmail, setSenderEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [dispatched, setDispatched] = useState(false)

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('shababahmedtazin2021@gmail.com')
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      window.location.href = 'mailto:shababahmedtazin2021@gmail.com'
    }
  }

  const handleDispatchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const cleanSubject = subject.trim() || 'Correspondence — Shabab Ahmed'
    const lines = [
      senderName.trim() ? `From: ${senderName.trim()}` : '',
      senderEmail.trim() ? `Reply address: ${senderEmail.trim()}` : '',
      '',
      body.trim()
    ]
      .filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''))
      .join('\n')

    const mailtoHref = `mailto:shababahmedtazin2021@gmail.com?subject=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(lines)}`
    setDispatched(true)
    window.location.href = mailtoHref
    window.setTimeout(() => setDispatched(false), 3200)
  }

  return (
    <div className='bg-[#f6f4f0] text-[#171412]'>
      {/* 1. WORK — FORTHCOMING */}
      <section id='work' className='border-t border-[#171412]/12 py-20 sm:py-28 lg:pt-36 lg:pb-32'>
        <div className={CONTAINER}>
          <div className='grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12'>
            <div className='lg:col-span-4'>
              <m.p
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={VIEWPORT}
                transition={POP_SPRING}
                style={{ willChange: 'transform, opacity' }}
                className='text-[11px] font-semibold tracking-[0.22em] text-[#77716e] uppercase'
              >
                WORK
              </m.p>
            </div>

            <div className='lg:col-span-8'>
              <m.h2
                initial={{ opacity: 0, y: 24, scale: 0.985 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={VIEWPORT}
                transition={POP_SPRING}
                className='font-ea-display text-3xl leading-[1.06] font-black tracking-[-0.03em] text-[#171412] uppercase sm:text-5xl lg:text-[54px]'
                style={{ textWrap: 'balance', willChange: 'transform, opacity' }}
              >
                Forthcoming work, housed here.
              </m.h2>

              <m.div
                initial={{ opacity: 0, y: 28, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={VIEWPORT}
                whileHover={{ y: -5, scale: 1.012 }}
                whileTap={{ scale: 0.986, y: -1 }}
                transition={{
                  ...POP_SPRING,
                  y: BOUNCE_SPRING,
                  scale: BOUNCE_SPRING
                }}
                style={{ willChange: 'transform, opacity' }}
                className='group mt-10 cursor-default rounded-md border border-[#171412]/14 bg-[#fbf9f5] p-8 shadow-[0_22px_48px_-24px_rgba(23,20,18,0.3)] transition-colors duration-300 hover:border-[#171412]/28 sm:p-12'
              >
                <div className='flex items-start justify-between gap-6 border-b border-[#171412]/10 pb-6'>
                  <span className='font-ea-mono text-[11px] tracking-[0.2em] text-[#77716e] uppercase transition-colors duration-300 group-hover:text-[#171412]'>
                    Archive · Ledger 00
                  </span>
                  <m.span
                    aria-hidden
                    animate={{ scale: [1, 1.45, 1], opacity: [0.8, 1, 0.8] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ willChange: 'transform, opacity' }}
                    className='h-2 w-2 shrink-0 bg-[#ff4829]'
                  />
                </div>

                <p className='font-ea-mono mt-8 text-lg leading-relaxed text-[#171412] transition-transform duration-300 group-hover:translate-x-1 sm:text-xl'>
                  Vacant for now. Revisit shortly.
                </p>
              </m.div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INSTRUMENTS — TOOLKIT */}
      <section id='toolkit' className='border-t border-[#171412]/12 py-20 sm:py-28 lg:py-32'>
        <div className={CONTAINER}>
          <div className='grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12'>
            <div className='lg:col-span-4'>
              <m.p
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={VIEWPORT}
                transition={POP_SPRING}
                style={{ willChange: 'transform, opacity' }}
                className='text-[11px] font-semibold tracking-[0.22em] text-[#77716e] uppercase'
              >
                INSTRUMENTS
              </m.p>
            </div>

            <div className='lg:col-span-8'>
              <m.h2
                initial={{ opacity: 0, y: 24, scale: 0.985 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={VIEWPORT}
                transition={POP_SPRING}
                className='font-ea-display text-3xl leading-[1.06] font-black tracking-[-0.03em] text-[#171412] uppercase sm:text-5xl lg:text-[54px]'
                style={{ textWrap: 'balance', willChange: 'transform, opacity' }}
              >
                The instruments behind each build.
              </m.h2>

              <div className='mt-12 grid grid-cols-1 items-start gap-12 border-t border-[#171412]/14 pt-12 md:grid-cols-2 md:gap-10'>
                <IconFolder
                  index='01'
                  title='Instruments'
                  icons={INSTRUMENT_ICONS}
                />
                <IconFolder
                  index='02'
                  title='Platforms & environments'
                  icons={PLATFORM_ICONS}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CONTACT — REACH OUT */}
      <section id='contact' className='border-t border-[#171412]/12 bg-[#efe9df]/55 py-20 sm:py-28 lg:py-32'>
        <div className={CONTAINER}>
          <div className='grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12'>
            <div className='lg:col-span-4'>
              <m.p
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={VIEWPORT}
                transition={POP_SPRING}
                style={{ willChange: 'transform, opacity' }}
                className='text-[11px] font-semibold tracking-[0.22em] text-[#77716e] uppercase'
              >
                REACH OUT
              </m.p>
            </div>

            <div className='lg:col-span-8'>
              <m.h2
                initial={{ opacity: 0, y: 24, scale: 0.985 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={VIEWPORT}
                transition={POP_SPRING}
                className='font-ea-display text-3xl leading-[1.06] font-black tracking-[-0.03em] text-[#171412] uppercase sm:text-5xl lg:text-[54px]'
                style={{ textWrap: 'balance', willChange: 'transform, opacity' }}
              >
                A concept in mind? Let&apos;s build it.
              </m.h2>

              <m.p
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                transition={{ ...POP_SPRING, delay: 0.06 }}
                style={{ willChange: 'transform, opacity' }}
                className='mt-7 max-w-2xl text-lg leading-[1.6] font-light text-[#171412]/85 sm:text-xl'
              >
                Open to project inquiries, collaborations, and technical discussions.
              </m.p>

              <m.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                transition={{ ...POP_SPRING, delay: 0.12 }}
                style={{ willChange: 'transform, opacity' }}
                className='mt-9 flex flex-wrap items-center gap-4'
              >
                <InkButton
                  label='Dispatch a message'
                  icon='up-right'
                  onClick={() => setComposerOpen(prev => !prev)}
                />

                <ShinyButton
                  variant='paper'
                  size='md'
                  onClick={handleCopyEmail}
                  ariaLabel={copied ? 'Address copied' : 'Copy address'}
                >
                  <AnimatePresence mode='wait' initial={false}>
                    {copied ? (
                      <m.span
                        key='copied'
                        initial={{ opacity: 0, scale: 0.8, y: 4 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: -4 }}
                        transition={BOUNCE_SPRING}
                        className='inline-flex items-center gap-2'
                      >
                        <CheckIcon className='h-3.5 w-3.5 text-[#ff4829]' strokeWidth={2.2} aria-hidden />
                        <span>Address copied</span>
                      </m.span>
                    ) : (
                      <m.span
                        key='copy'
                        initial={{ opacity: 0, scale: 0.8, y: 4 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: -4 }}
                        transition={BOUNCE_SPRING}
                        className='inline-flex items-center gap-2'
                      >
                        <CopyIcon className='h-3.5 w-3.5' strokeWidth={1.8} aria-hidden />
                        <span>Copy address</span>
                      </m.span>
                    )}
                  </AnimatePresence>
                </ShinyButton>
              </m.div>

              <AnimatePresence initial={false}>
                {composerOpen && (
                  <m.form
                    initial={{ opacity: 0, y: 18, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 22, mass: 0.7 }}
                    style={{ willChange: 'transform, opacity' }}
                    onSubmit={handleDispatchSubmit}
                    className='mt-8 rounded-md border border-[#171412]/16 bg-[#fbf9f5] p-6 shadow-[0_18px_40px_-20px_rgba(23,20,18,0.35)] sm:p-8'
                  >
                    <div className='flex items-center justify-between border-b border-[#171412]/12 pb-4'>
                      <p className='text-[11px] font-semibold tracking-[0.22em] text-[#77716e] uppercase'>
                        Direct Dispatch · shababahmedtazin2021@gmail.com
                      </p>
                      <ShinyButton
                        variant='paper'
                        size='sm'
                        onClick={() => setComposerOpen(false)}
                        label='Close'
                      />
                    </div>

                    <div className='mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2'>
                      <m.label whileTap={{ scale: 0.995 }} className='block'>
                        <span className='block text-[11px] font-semibold tracking-[0.16em] text-[#77716e] uppercase'>
                          Sender
                        </span>
                        <input
                          type='text'
                          value={senderName}
                          onChange={event => setSenderName(event.target.value)}
                          placeholder='Full name'
                          className='font-ea-mono mt-2 w-full border-b border-[#171412]/25 bg-transparent py-2 text-[15px] text-[#171412] placeholder-[#77716e]/60 outline-none transition-colors focus:border-[#ff4829]'
                        />
                      </m.label>

                      <m.label whileTap={{ scale: 0.995 }} className='block'>
                        <span className='block text-[11px] font-semibold tracking-[0.16em] text-[#77716e] uppercase'>
                          Return address
                        </span>
                        <input
                          type='email'
                          value={senderEmail}
                          onChange={event => setSenderEmail(event.target.value)}
                          placeholder='name@domain.com'
                          className='font-ea-mono mt-2 w-full border-b border-[#171412]/25 bg-transparent py-2 text-[15px] text-[#171412] placeholder-[#77716e]/60 outline-none transition-colors focus:border-[#ff4829]'
                        />
                      </m.label>
                    </div>

                    <m.label whileTap={{ scale: 0.995 }} className='mt-5 block'>
                      <span className='block text-[11px] font-semibold tracking-[0.16em] text-[#77716e] uppercase'>
                        Subject
                      </span>
                      <input
                        type='text'
                        value={subject}
                        onChange={event => setSubject(event.target.value)}
                        placeholder='Scope, project, or inquiry'
                        className='font-ea-mono mt-2 w-full border-b border-[#171412]/25 bg-transparent py-2 text-[15px] text-[#171412] placeholder-[#77716e]/60 outline-none transition-colors focus:border-[#ff4829]'
                      />
                    </m.label>

                    <m.label whileTap={{ scale: 0.995 }} className='mt-5 block'>
                      <span className='block text-[11px] font-semibold tracking-[0.16em] text-[#77716e] uppercase'>
                        Message
                      </span>
                      <textarea
                        rows={4}
                        required
                        value={body}
                        onChange={event => setBody(event.target.value)}
                        placeholder='Outline objectives, schedule, or technical particulars.'
                        className='font-ea-mono mt-2 w-full resize-y border-b border-[#171412]/25 bg-transparent py-2 text-[15px] leading-relaxed text-[#171412] placeholder-[#77716e]/60 outline-none transition-colors focus:border-[#ff4829]'
                      />
                    </m.label>

                    <div className='mt-6 flex flex-wrap items-center justify-between gap-4'>
                      <InkButton
                        type='submit'
                        label={dispatched ? 'Dispatch opened' : 'Transmit via mail'}
                        icon='up-right'
                      />
                      <span className='font-ea-mono text-[11px] tracking-[0.12em] text-[#77716e] uppercase'>
                        Opens default mail client
                      </span>
                    </div>
                  </m.form>
                )}
              </AnimatePresence>

              {/* Social & direct logo buttons */}
              <m.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                transition={{ ...POP_SPRING, delay: 0.16 }}
                style={{ willChange: 'transform, opacity' }}
                className='mt-10 flex flex-wrap items-center gap-3 border-t border-[#171412]/12 pt-8'
              >
                {CHANNELS.map(channel => (
                  <ShinyButton
                    key={channel.id}
                    variant='paper'
                    size='icon'
                    href={channel.href}
                    ariaLabel={channel.label}
                    title={channel.label}
                    target={channel.external ? '_blank' : undefined}
                    rel={channel.external ? 'noreferrer' : undefined}
                  >
                    <ChannelLogo id={channel.id} />
                  </ShinyButton>
                ))}
              </m.div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FOOTER */}
      <footer className='border-t border-[#171412]/14 bg-[#f6f4f0] py-12'>
        <div className={CONTAINER}>
          <m.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={POP_SPRING}
            style={{ willChange: 'transform, opacity' }}
            className='space-y-1.5'
          >
            <p className='text-[15px] font-medium text-[#171412]'>
              Based in Dhaka. Thank you for visiting.
            </p>
            <p className='text-[13px] text-[#77716e]'>© {new Date().getFullYear()} Shabab Ahmed. All rights reserved.</p>
          </m.div>
        </div>
      </footer>
    </div>
  )
}
