// components/sections/Hero.tsx
'use client';

import { motion } from 'framer-motion';
import Magnetic from '@/components/animations/Magnetic';
import GlassSurface from '@/components/ui/GlassSurface';
import { ArrowUpRight } from 'lucide-react';
import { AuroraTextEffect } from '@/components/lightswind/aurora-text-effect';
import dynamic from 'next/dynamic';
import { useState, useEffect, useRef, useMemo } from 'react';

const LiquidMetal = dynamic(
  () => import('@paper-design/shaders-react').then((mod) => mod.LiquidMetal),
  { ssr: false }
);

export default function Hero() {
  const [mounted, setMounted] = useState(false);
  const [presets, setPresets] = useState<any[] | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [shaderVisible, setShaderVisible] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMounted(true);
    const isTouch = navigator.maxTouchPoints > 0;
    setIsTouchDevice(isTouch);

    // Load the LiquidMetal shader for all devices
    import('@paper-design/shaders-react').then((mod) => {
      setPresets(mod.liquidMetalPresets);
    });
  }, []);

  // Listen for mobile menu open/close to immediately halt WebGL render loop and free GPU
  useEffect(() => {
    const handleMenu = (e: Event) => {
      const custom = e as CustomEvent<{ open: boolean }>;
      setIsMenuOpen(Boolean(custom.detail?.open));
    };
    window.addEventListener('portfolio:menu-toggle', handleMenu);
    return () => window.removeEventListener('portfolio:menu-toggle', handleMenu);
  }, []);

  // Pause the shader when the Hero section is scrolled completely out of view
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => setShaderVisible(entry.isIntersecting),
      { threshold: 0.01 }
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const handleScrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const themeTint = '#32528C';

  // Base speed is 0.6; always live and animated across all refresh rates (60/90/120 Hz)
  const baseSpeed = presets?.[0]?.params?.speed ?? 0.6;
  const shaderSpeed = isMenuOpen ? 0 : baseSpeed;

  // Optimized WebGL context with alpha: true so the LiquidMetal cube floats transparently behind the Name
  const webGlAttributes = useMemo<WebGLContextAttributes>(
    () => ({
      powerPreference: 'high-performance',
      alpha: true,
      depth: false,
      stencil: false,
      antialias: true,
    }),
    []
  );

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative w-full min-h-[100svh] md:min-h-screen flex flex-col justify-center items-center pt-24 pb-16 sm:pt-28 sm:pb-16 md:pt-20 md:pb-12 overflow-x-hidden bg-transparent touch-pan-y"
      style={{ touchAction: 'pan-y' }}
    >
      {/* Subtle grid texture */}
      <div className="absolute inset-0 pointer-events-none z-[1] bg-[linear-gradient(to_right,rgba(var(--accent-rgb),0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(var(--accent-rgb),0.02)_1px,transparent_1px)] bg-[size:4rem_4rem]" />

      {/* Hero Content */}
      <div
        className="relative sm:static flex flex-col items-center text-center max-w-4xl px-5 sm:px-6 md:px-8 pt-6 pb-6 md:pt-8 md:pb-8 gap-5 sm:gap-6 md:gap-6 select-none touch-pan-y"
        style={{ touchAction: 'pan-y' }}
      >
        {/* Mobile: centers Liquid Metal cube strictly behind Name + Subtitle; sm+: static so cube centers on Hero */}
        <div className="relative sm:static flex flex-col items-center justify-center gap-4 sm:gap-6 min-h-[280px] sm:min-h-0 w-full pt-3 sm:pt-0">
          {/* Liquid Metal Cube: centered on Name + Subtitle on mobile, centered behind all Hero content on sm+ */}
          <div
            id="hero-canvas-container"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[2] w-[280px] h-[280px] sm:w-[400px] sm:h-[400px] md:w-[480px] md:h-[480px] [&_canvas]:!w-full [&_canvas]:!h-full [&_canvas]:!block"
            style={{ isolation: 'isolate', contain: 'layout paint' }}
          >
            {presets && shaderVisible && (
              <LiquidMetal
                {...(presets[0]?.params || presets[0] || {})}
                shape="diamond"
                fit="contain"
                scale={0.92}
                rotation={90}
                speed={shaderSpeed}
                colorBack="#00000000"
                colorTint={themeTint}
                style={{ width: '100%', height: '100%', background: 'transparent' }}
                minPixelRatio={1}
                maxPixelCount={isTouchDevice ? 380000 : 850000}
                webGlContextAttributes={webGlAttributes}
              />
            )}
          </div>

          {/* Main Name */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 pointer-events-none flex items-center justify-center mt-2 sm:mt-3"
          >
            <h1 className="sr-only">Shabab Ahmed</h1>
            <AuroraTextEffect
              text="Shabab Ahmed"
              fontSize="clamp(34px, 7.2vw, 82px)"
              textClassName="font-signature font-semibold tracking-[0.04em] leading-none"
              colors={{
                first: '#F1F5F9',
                second: '#BAE6FD',
                third: '#60A5FA',
                fourth: '#3B82F6',
              }}
              animationSpeed={{ first: 9 }}
            />
          </motion.div>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 inline-block font-editorial font-medium tracking-wide max-w-[290px] sm:max-w-none"
            style={{ fontSize: 'clamp(22px, 4.8vw, 36px)' }}
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 select-none pointer-events-none"
              style={{
                WebkitTextStroke: '1px rgba(6, 8, 14, 0.72)',
                WebkitTextFillColor: 'transparent',
                color: 'transparent',
              }}
            >
              I don&apos;t code. I just talk to AI until it does.
            </span>
            <span className="relative z-10 text-frost text-liquid-pop">
              I don&apos;t code. I just talk to AI until it does.
            </span>
          </motion.p>
        </div>

        {/* CTA Buttons — substantial gap below Liquid Metal cube on mobile, standard spacing on sm+ */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex flex-row gap-2.5 sm:gap-4 justify-center items-center mt-8 sm:mt-5 md:mt-4 w-full sm:w-auto px-2 sm:px-0"
        >
          <Magnetic className="flex-initial">
            <button
              onClick={() => handleScrollTo('projects')}
              className="group relative inline-flex items-center justify-center p-0 rounded-full focus:outline-none cursor-pointer select-none transition-transform active:scale-[0.97] w-auto"
              aria-label="See the work"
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
                className="warm-breathe-glow px-3.5 sm:px-7 py-2 sm:py-3 h-[42px] sm:h-12 w-auto min-w-0 sm:min-w-[165px] transition-all duration-300 group-hover:scale-[1.02] flex items-center justify-center"
              >
                <div className="flex items-center justify-center gap-1.5 sm:gap-2.5">
                  {/* Precise warm light breathing beacon */}
                  <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-80" />
                    <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-amber-500 shadow-[0_0_10px_#F59E0B]" />
                  </span>

                  {/* Button text with precision typography */}
                  <span className="font-dmSans font-semibold text-xs sm:text-sm text-ink tracking-wide whitespace-nowrap transition-colors duration-200 group-hover:text-amber-400">
                    See the work
                  </span>

                  {/* Precision warm micro-arrow */}
                  <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-amber-500/85 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-400" />
                </div>
              </GlassSurface>
            </button>
          </Magnetic>
          <Magnetic className="flex-initial">
            <button
              onClick={() => handleScrollTo('contact')}
              className="group relative inline-flex items-center justify-center p-0 rounded-full focus:outline-none cursor-pointer select-none transition-transform active:scale-[0.97] w-auto"
              aria-label="Say hi"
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
                className="warm-breathe-glow px-3.5 sm:px-7 py-2 sm:py-3 h-[42px] sm:h-12 w-auto min-w-0 sm:min-w-[165px] transition-all duration-300 group-hover:scale-[1.02] flex items-center justify-center"
              >
                <div className="flex items-center justify-center gap-1.5 sm:gap-2.5">
                  {/* Precise warm light breathing beacon */}
                  <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-80" />
                    <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-amber-500 shadow-[0_0_10px_#F59E0B]" />
                  </span>

                  {/* Button text with precision typography */}
                  <span className="font-dmSans font-semibold text-xs sm:text-sm text-ink tracking-wide whitespace-nowrap transition-colors duration-200 group-hover:text-amber-400">
                    Say hi
                  </span>

                  {/* Precision warm micro-arrow */}
                  <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-amber-500/85 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-400" />
                </div>
              </GlassSurface>
            </button>
          </Magnetic>
        </motion.div>
      </div>
    </section>
  );
}
