import { LazyMotion, MotionConfig, domAnimation } from 'motion/react'
import EditorialHero from './components/EditorialHero'
import type { EditorialVolume } from './components/EditorialHero'
import { PortfolioSections } from './components/PortfolioSections'
import { SmoothScrollNav } from './components/SmoothScrollNav'
import portraitImg from './assets/images/portrait.png'

const VOLUMES: EditorialVolume[] = [
  {
    label: 'Volume I',
    title: 'Digital Architecture',
    coverLines: ['Digital', 'archi-', 'tecture'],
    topics: ['Systems', 'Utilities'],
    art: 'sunrise',
    colors: { cover: '#f8dccb', type: '#171412', spine: '#ff9f80' },
    chapter: 'Principle I',
    chapterTitle: 'Lucid Blueprint',
    text: 'Each endeavour begins with a lucid blueprint and ends with a functional product. Every detail verified — nothing incomplete.'
  },
  {
    label: 'Volume II',
    title: 'Machine Systems',
    coverLines: ['Machine', 'systems', 'craft'],
    topics: ['Compute', 'Models'],
    art: 'lamp',
    colors: { cover: '#d3e3d2', type: '#171412', spine: '#8fb59a' },
    chapter: 'Principle II',
    chapterTitle: 'Structured Compute',
    text: 'Machine learning models, silicon architectures, and software pipelines structured cleanly from specification through execution.'
  },
  {
    label: 'Volume III',
    title: 'Silicon & Markets',
    coverLines: ['Silicon', 'and', 'markets'],
    topics: ['Nano Tech', 'Finance'],
    art: 'path',
    colors: { cover: '#e2daf0', type: '#171412', spine: '#b4a6d8' },
    chapter: 'Principle III',
    chapterTitle: 'Exactitude',
    text: 'Technical inquiry spanning nano-scale hardware, capital allocation, and durable computational primitives.'
  },
  {
    label: 'Volume IV',
    title: 'Strategy & Intent',
    coverLines: ['Strategy', 'and', 'intent'],
    topics: ['Platforms', 'Product'],
    art: 'days',
    colors: { cover: '#d3e6f1', type: '#171412', spine: '#a3c8de' },
    chapter: 'Principle IV',
    chapterTitle: 'Operational Form',
    text: 'Applications, platforms, and utilities built without ornament — deliberate engineering shipped complete.'
  }
]

export default function App() {
  return (
    <MotionConfig reducedMotion='user'>
      <LazyMotion features={domAnimation}>
        <SmoothScrollNav />
        <main className='min-h-screen bg-[#f6f4f0] text-[#171412]'>
          <EditorialHero
            brand={{
              name: 'Shabab',
              href: '#top',
              logoSrc: './assets/signature.png'
            }}
            navLinks={{
              left: [
                { label: 'Profile', href: '#top', active: true },
                { label: 'Work', href: '#work' }
              ],
              right: [
                { label: 'Instruments', href: '#toolkit' },
                { label: 'Contact', href: '#contact' }
              ]
            }}
            navCta={{ label: 'Reach out', href: '#contact' }}
            navStatus={{ label: 'Dhaka', detail: 'Operational' }}
            name={{ first: 'Shabab', last: 'Ahmed' }}
            intro={{
              roles: ['Place for Lucid Builds'],
              headline: [],
              description: '',
              actions: [
                { label: 'View the work', href: '#work' },
                { label: 'Reach out', href: '#contact' }
              ]
            }}
            portrait={{
              src: portraitImg,
              width: 1188,
              height: 1628,
              alt: 'Original studio-lit cutout portrait of Shabab Ahmed leaning on an architectural pedestal'
            }}
            books={VOLUMES}
            bookCard={{
              href: '#toolkit',
              open: 'Open',
              close: 'Close and inspect next volume',
              folio: '01'
            }}
            letter={{
              eyebrow: 'Studio dispatch',
              greeting: 'Specification —',
              stamp: 'Verified',
              postmark: 'Dhaka',
              seal: 'S',
              sealing: 'Archived for dispatch',
              signatureSrc: './assets/signature.png',
              messages: [
                'Each endeavour begins with a lucid blueprint and ends with a functional product.',
                'Every detail verified before release — nothing left incomplete.',
                'Applications, platforms, and utilities charted with exactitude.',
                'Assembled in Dhaka. Correspondence open for technical discourse.'
              ],
              counter: 'Note'
            }}
            socialLinks={[]}
          />

          <PortfolioSections />
        </main>
      </LazyMotion>
    </MotionConfig>
  )
}
