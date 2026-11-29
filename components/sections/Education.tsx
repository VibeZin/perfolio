// components/sections/Education.tsx
'use client';

import { motion } from 'framer-motion';
import { GraduationCap, Award, BookOpen, School } from 'lucide-react';
import {
  ScrollTimeline,
  type TimelineEvent,
} from '@/components/lightswind/scroll-timeline';

const EDUCATION_EVENTS: TimelineEvent[] = [
  {
    id: 'uap-bba',
    year: 'Present • 2nd Semester',
    title: 'Business Administration',
    subtitle: 'University of Asia Pacific, Dhaka',
    badge: 'Currently Enrolled',
    badgeVariant: 'active',
    icon: <GraduationCap className="h-3.5 w-3.5 text-amber-400" />,
  },
  {
    id: 'udayan-hsc',
    year: 'Higher Secondary',
    title: 'HSC',
    subtitle: 'Udayan Uccha Madhyamik Bidyalaya, Dhaka',
    badge: 'Completed',
    badgeVariant: 'completed',
    icon: <BookOpen className="h-3.5 w-3.5 text-sky-400" />,
  },
  {
    id: 'udayan-ssc',
    year: 'Secondary',
    title: 'SSC',
    subtitle: 'Udayan Uccha Madhyamik Bidyalaya, Dhaka',
    badge: 'Completed',
    badgeVariant: 'completed',
    icon: <Award className="h-3.5 w-3.5 text-sky-400" />,
  },
  {
    id: 'udayan-jsc',
    year: 'Junior Secondary',
    title: 'JSC',
    subtitle: 'Udayan Uccha Madhyamik Bidyalaya, Dhaka',
    badge: 'Completed',
    badgeVariant: 'completed',
    icon: <School className="h-3.5 w-3.5 text-frost" />,
  },
];

export default function Education() {
  return (
    <section
      id="education"
      className="py-[120px] px-6 max-w-[1100px] mx-auto w-full relative z-10 scroll-mt-24 select-none"
    >
      <div className="flex flex-col gap-12">
        {/* Header Block */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-4 items-start max-w-2xl"
        >
          <span className="section-label">03 / EDUCATION</span>
          <h2
            className="font-syne font-extrabold leading-tight tracking-tight text-ink"
            style={{ fontSize: 'clamp(32px, 5vw, 56px)' }}
          >
            The paper trail. (It exists. I checked.)
          </h2>
          <div className="h-[2px] w-[60px] bg-gradient-to-r from-accent to-gold mt-1" />
        </motion.div>

        {/* Scroll Timeline */}
        <ScrollTimeline
          events={EDUCATION_EVENTS}
          showHeader={false}
          cardAlignment="alternating"
          animationOrder="staggered"
          revealAnimation="fade"
          cardVariant="default"
          cardEffect="glow"
          progressIndicator={true}
          parallaxIntensity={0.12}
          progressLineWidth={3}
          dateFormat="badge"
        />

        {/* Bottom Quote */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="border-l-2 border-gold/80 pl-4 max-w-xl mx-auto text-center sm:text-left"
        >
          <p className="font-dmSans italic text-base text-frost leading-relaxed">
            &ldquo;Science background. Business path. Tech future.&rdquo;
          </p>
        </motion.div>
      </div>
    </section>
  );
}
