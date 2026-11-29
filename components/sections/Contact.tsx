// components/sections/Contact.tsx
'use client';

import { motion } from 'framer-motion';
import { Instagram, Facebook, Github, ArrowUpRight } from 'lucide-react';
import Magnetic from '@/components/animations/Magnetic';
import GlassSurface from '@/components/ui/GlassSurface';
import { AuroraTextEffect } from '@/components/lightswind/aurora-text-effect';

export default function Contact() {
  const headingText = "Got an idea? Say less.";

  // Framer motion variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const wordVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1] as any,
      },
    },
  };

  const fadeUpVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1] as any,
      },
    },
  };

  const socialIcons = [
    { icon: Instagram, href: "https://www.instagram.com/shababahmedtzn/", name: "Instagram" },
    { icon: Facebook, href: "https://www.facebook.com/shababahmedtzn/", name: "Facebook" },
    { icon: Github, href: "https://github.com/VibeZin", name: "Github" },
  ];

  return (
    <section
      id="contact"
      className="py-[120px] px-6 max-w-[1100px] mx-auto w-full relative z-10 scroll-mt-24 select-none flex items-center justify-center"
    >
      {/* Ambient glow — box-shadow instead of filter:blur to avoid raster upload */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full opacity-[0.12] pointer-events-none"
        style={{ boxShadow: '0 0 120px 60px rgba(var(--accent-rgb), 0.15)' }}
      />

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-100px' }}
        variants={containerVariants}
        className="max-w-[700px] w-full text-center flex flex-col items-center gap-8 relative z-10"
      >
        {/* Section Label */}
        <motion.span variants={wordVariants} className="section-label">
          GET IN TOUCH
        </motion.span>

        {/* Aurora Heading — matches Hero font and palette */}
        <motion.div variants={fadeUpVariants} className="w-full flex justify-center">
          <h2 className="sr-only">{headingText}</h2>
          <AuroraTextEffect
            text={headingText}
            fontSize="clamp(28px, 5.4vw, 60px)"
            textClassName="font-signature font-semibold tracking-[0.04em] leading-tight"
            colors={{
              first: '#F1F5F9',
              second: '#BAE6FD',
              third: '#60A5FA',
              fourth: '#3B82F6',
            }}
            animationSpeed={{ first: 9 }}
          />
        </motion.div>

        {/* Sub-text — matches Hero subtitle font */}
        <motion.p
          variants={fadeUpVariants}
          className="font-editorial font-medium tracking-wide text-frost text-liquid-pop leading-relaxed max-w-[540px] mx-auto"
          style={{ fontSize: 'clamp(20px, 3.6vw, 28px)' }}
        >
          Collabs, builds, or random tech yapping — let&apos;s cook.
        </motion.p>

        {/* Main CTA Mail Button */}
        <motion.div variants={fadeUpVariants} className="mt-4 flex justify-center">
          <Magnetic>
            <a
              href="mailto:shababahmedtazin2021@gmail.com"
              className="group relative inline-flex items-center justify-center p-0 rounded-full focus:outline-none cursor-pointer select-none transition-transform active:scale-[0.97]"
              aria-label="Send a mail"
            >
              <GlassSurface
                displace={0.6}
                distortionScale={270}
                redOffset={10}
                greenOffset={14}
                blueOffset={2}
                brightness={45}
                opacity={0.43}
                mixBlendMode="screen"
                borderRadius={9999}
                className="warm-breathe-glow px-8 py-3.5 h-[56px] min-w-[210px] transition-all duration-300 group-hover:scale-[1.02] flex items-center justify-center"
              >
                <div className="flex items-center justify-center gap-2.5">
                  {/* Precise warm light breathing beacon */}
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-80" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500 shadow-[0_0_10px_#F59E0B]" />
                  </span>

                  {/* Button text with precision typography */}
                  <span className="font-dmSans font-semibold text-base text-ink tracking-wide whitespace-nowrap transition-colors duration-200 group-hover:text-amber-400">
                    Send a mail
                  </span>

                  {/* Precision warm micro-arrow */}
                  <ArrowUpRight className="w-4 h-4 text-amber-500/85 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-400" />
                </div>
              </GlassSurface>
            </a>
          </Magnetic>
        </motion.div>

        {/* Social Icons Container — pure liquid glassmorphic buttons */}
        <motion.div variants={fadeUpVariants} className="flex flex-col gap-4 items-center mt-6">
          <div className="flex gap-4">
            {socialIcons.map((social) => {
              const IconComp = social.icon;
              return (
                <motion.a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.12, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="group relative inline-flex items-center justify-center rounded-full focus:outline-none cursor-pointer select-none"
                  aria-label={social.name}
                >
                  <GlassSurface
                    borderRadius={9999}
                    className="w-12 h-12 rounded-full transition-all duration-300 group-hover:border-amber-400/60 group-hover:shadow-[0_0_20px_rgba(245,158,11,0.35)] flex items-center justify-center text-frost group-hover:text-amber-400"
                  >
                    <IconComp className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
                  </GlassSurface>
                </motion.a>
              );
            })}
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
