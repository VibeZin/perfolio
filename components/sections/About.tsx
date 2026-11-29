// components/sections/About.tsx
'use client';

import { motion } from 'framer-motion';

export default function About() {
  const interests = [
    'Machine Learning & Systems',
    'Semiconductors',
    'Finance',
    'Stock Markets',
    'Chess',
    'Business Strategy',
    'Nano Tech',
    'CPU & GPU',
    'Software Craftsmanship',
    'Management',
    'Geopolitics',
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.5 },
    },
  };

  const titleVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as any },
    },
  };

  const interestsVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as any },
    },
  };

  return (
    <section
      id="about"
      className="py-[120px] px-6 max-w-[1100px] mx-auto w-full relative z-10 scroll-mt-24 select-none"
    >
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-100px' }}
        variants={containerVariants}
        className="flex flex-col gap-12"
      >
        {/* Top Header */}
        <motion.div variants={titleVariants} className="flex flex-col gap-4 items-start">
          <span className="section-label">ABOUT — THE SHORT VERSION</span>
          <h2 className="font-syne font-bold leading-tight tracking-tight text-ink" style={{ fontSize: 'clamp(36px, 5vw, 56px)' }}>
            BBA student by day. Professional AI-wrangler by... also day.
          </h2>
          <div className="h-[2px] w-[60px] bg-gradient-to-r from-accent to-gold" />
        </motion.div>

        {/* Interest Chips */}
        <motion.div variants={interestsVariants} className="flex flex-col gap-4 max-w-2xl">
          <span className="font-syne font-bold text-xs text-frost/70 uppercase tracking-[0.15em]">
            Into right now
          </span>
          <div className="flex flex-wrap gap-2.5">
            {interests.map((interest) => (
              <span
                key={interest}
                className="font-dmSans font-medium text-xs py-2 px-4 rounded-full border border-border bg-surface/30 text-frost hover:text-ink hover:border-accent transition-colors duration-300 cursor-default select-none"
              >
                {interest}
              </span>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
