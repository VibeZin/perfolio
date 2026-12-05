'use client'

import type React from 'react'
import { useId, useSyncExternalStore } from 'react'
import { m } from 'motion/react'

const BUTTON_SPRING = { type: 'spring' as const, stiffness: 540, damping: 16, mass: 0.65 }

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function prefersReducedMotion() {
  if (typeof window === 'undefined') return false
  return window.matchMedia?.(REDUCED_MOTION_QUERY)?.matches ?? false
}

function subscribeToReducedMotion(callback: () => void) {
  if (typeof window === 'undefined') return () => {}
  const mediaQueryList = window.matchMedia(REDUCED_MOTION_QUERY)
  mediaQueryList.addEventListener('change', callback)
  return () => mediaQueryList.removeEventListener('change', callback)
}

function getServerReducedMotionSnapshot() {
  return false
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeToReducedMotion,
    prefersReducedMotion,
    getServerReducedMotionSnapshot
  )
}

export type ShinyButtonVariant = 'ink' | 'paper'
export type ShinyButtonSize = 'cta' | 'cta-compact' | 'md' | 'sm' | 'compact' | 'icon'

export interface ShinyButtonProps {
  label?: string
  children?: React.ReactNode
  onClick?: () => void
  href?: string
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  target?: string
  rel?: string
  title?: string
  ariaLabel?: string
  className?: string
  variant?: ShinyButtonVariant
  size?: ShinyButtonSize
  fillColor?: string
  insetColor?: string
  labelColor?: string
  accentColor?: string
  accentSoftColor?: string
  shineColor?: string
  sweepDuration?: number
  easeDuration?: number
  arcWidth?: number
  cornerRadius?: number
  showSpeckle?: boolean
  showSheen?: boolean
  speckleOpacity?: number
  sheenOpacity?: number
}

const VARIANT_DEFAULTS: Record<
  ShinyButtonVariant,
  {
    fillColor: string
    insetColor: string
    labelColor: string
    accentColor: string
    accentSoftColor: string
    shineColor: string
    speckleDot: string
    speckleOpacity: number
    sheenOpacity: number
    breatheAlpha: number
  }
> = {
  ink: {
    fillColor: '#171412',
    insetColor: 'rgba(246, 244, 240, 0.16)',
    labelColor: '#f6f4f0',
    accentColor: '#ff4829',
    accentSoftColor: '#ff8a6b',
    shineColor: '#f6f4f0',
    speckleDot: 'rgba(246, 244, 240, 0.85)',
    speckleOpacity: 0.24,
    sheenOpacity: 0.32,
    breatheAlpha: 0.65
  },
  paper: {
    fillColor: '#fbf9f5',
    insetColor: 'rgba(23, 20, 18, 0.22)',
    labelColor: '#171412',
    accentColor: '#ff4829',
    accentSoftColor: '#ff7d5c',
    shineColor: '#ff4829',
    speckleDot: 'rgba(23, 20, 18, 0.4)',
    speckleOpacity: 0.16,
    sheenOpacity: 0.18,
    breatheAlpha: 0.35
  }
}

const SIZE_STYLES: Record<ShinyButtonSize, string> = {
  cta: 'height: 46px; padding-inline: 16px 5px; gap: 10px; font-size: 12px; letter-spacing: 0.04em;',
  'cta-compact': 'height: 44px; padding-inline: 13px 5px; gap: 7px; font-size: 11.5px; letter-spacing: 0.03em;',
  md: 'height: 46px; padding-inline: 18px; gap: 7px; font-size: 12px; letter-spacing: 0.04em;',
  compact: 'height: 44px; padding-inline: 14px; gap: 5px; font-size: 11.5px; letter-spacing: 0.03em;',
  sm: 'height: 36px; padding-inline: 12px; gap: 5px; font-size: 10.5px; letter-spacing: 0.06em;',
  icon: 'width: 46px; height: 46px; padding: 0; gap: 0; font-size: 12px; letter-spacing: 0.04em;'
}

export function ShinyButton({
  label,
  children,
  onClick,
  href,
  type = 'button',
  disabled = false,
  target,
  rel,
  title,
  ariaLabel,
  className = '',
  variant = 'ink',
  size = 'md',
  fillColor,
  insetColor,
  labelColor,
  accentColor,
  accentSoftColor,
  shineColor,
  sweepDuration = 9,
  easeDuration = 1.35,
  arcWidth = 12,
  cornerRadius = 999,
  showSpeckle = true,
  showSheen = true,
  speckleOpacity,
  sheenOpacity
}: ShinyButtonProps) {
  const reducedMotion = usePrefersReducedMotion()
  const instanceId = useId().replace(/[^a-zA-Z0-9]/g, '')
  const scope = `gleam-edge-${instanceId}`
  const palette = VARIANT_DEFAULTS[variant]

  const resolvedFill = fillColor ?? palette.fillColor
  const resolvedInset = insetColor ?? palette.insetColor
  const resolvedLabel = labelColor ?? palette.labelColor
  const resolvedAccent = accentColor ?? palette.accentColor
  const resolvedAccentSoft = accentSoftColor ?? palette.accentSoftColor
  const resolvedShine = shineColor ?? palette.shineColor
  const resolvedSpeckleOpacity = speckleOpacity ?? palette.speckleOpacity * 0.7
  const resolvedSheenOpacity = sheenOpacity ?? palette.sheenOpacity * 0.72

  const css = `
    @property --gradient-angle-${instanceId} {
      syntax: "<angle>";
      initial-value: 0deg;
      inherits: false;
    }
    @property --gradient-angle-offset-${instanceId} {
      syntax: "<angle>";
      initial-value: 0deg;
      inherits: false;
    }
    @property --gradient-percent-${instanceId} {
      syntax: "<percentage>";
      initial-value: ${arcWidth}%;
      inherits: false;
    }
    @property --gradient-shine-${instanceId} {
      syntax: "<color>";
      initial-value: ${resolvedShine};
      inherits: false;
    }

    .${scope} {
      --gleam-base: ${resolvedFill};
      --gleam-inset: ${resolvedInset};
      --gleam-label: ${resolvedLabel};
      --gleam-accent: ${resolvedAccent};
      --gleam-accent-soft: ${resolvedAccentSoft};
      --animation: gradient-angle-${instanceId} linear infinite;
      --duration: ${sweepDuration}s;
      --shadow-size: 2px;
      --transition: ${easeDuration}s cubic-bezier(0.25, 1, 0.5, 1);

      isolation: isolate;
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin: 0;
      overflow: hidden;
      cursor: pointer;
      outline-offset: 3px;
      ${SIZE_STYLES[size]}
      line-height: 1;
      font-weight: 600;
      text-transform: uppercase;
      text-decoration: none;
      white-space: nowrap;
      border: 1px solid transparent;
      border-radius: ${cornerRadius}px;
      color: var(--gleam-label);
      background:
        linear-gradient(var(--gleam-base), var(--gleam-base)) padding-box,
        conic-gradient(
          from calc(var(--gradient-angle-${instanceId}) - var(--gradient-angle-offset-${instanceId})),
          transparent 0%,
          color-mix(in srgb, var(--gleam-accent) 14%, transparent) calc(var(--gradient-percent-${instanceId}) * 0.65),
          color-mix(in srgb, var(--gleam-accent) 44%, transparent) calc(var(--gradient-percent-${instanceId}) * 1.35),
          color-mix(in srgb, var(--gradient-shine-${instanceId}) 58%, transparent) calc(var(--gradient-percent-${instanceId}) * 2),
          color-mix(in srgb, var(--gleam-accent) 42%, transparent) calc(var(--gradient-percent-${instanceId}) * 2.7),
          color-mix(in srgb, var(--gleam-accent) 12%, transparent) calc(var(--gradient-percent-${instanceId}) * 3.45),
          transparent calc(var(--gradient-percent-${instanceId}) * 4.2)
        ) border-box;
      box-shadow:
        inset 0 0 0 1px var(--gleam-inset),
        inset 0 0 14px -4px color-mix(in srgb, var(--gleam-accent) 18%, transparent),
        0 6px 20px -10px color-mix(in srgb, var(--gleam-accent) 26%, transparent);
      will-change: transform;
      backface-visibility: hidden;
      transition:
        box-shadow var(--transition),
        opacity 0.25s ease,
        --gradient-angle-offset-${instanceId} var(--transition),
        --gradient-percent-${instanceId} var(--transition),
        --gradient-shine-${instanceId} var(--transition);
    }

    .${scope}:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .${scope}::before,
    .${scope}::after,
    .${scope}-content::before {
      content: "";
      pointer-events: none;
      position: absolute;
      inset-inline-start: 50%;
      inset-block-start: 50%;
      translate: -50% -50%;
      z-index: -1;
    }

    .${scope}::before {
      --size: calc(100% - var(--shadow-size) * 3);
      --position: 2px;
      --space: calc(var(--position) * 2);
      width: var(--size);
      height: var(--size);
      background: radial-gradient(
        circle at var(--position) var(--position),
        ${palette.speckleDot} calc(var(--position) / 4),
        transparent 0
      ) padding-box;
      background-size: var(--space) var(--space);
      background-repeat: space;
      mask-image: conic-gradient(
        from calc(var(--gradient-angle-${instanceId}) + 45deg),
        transparent,
        rgba(0, 0, 0, 0.65) 14%,
        transparent 34%,
        transparent 66%,
        rgba(0, 0, 0, 0.65) 86%,
        transparent
      );
      border-radius: inherit;
      opacity: ${showSpeckle ? resolvedSpeckleOpacity : 0};
      z-index: -1;
    }

    .${scope}::after {
      --animation: shimmer-${instanceId} linear infinite;
      width: 115%;
      aspect-ratio: 1;
      background: radial-gradient(
        circle at 50% 0%,
        color-mix(in srgb, var(--gleam-accent) 46%, transparent),
        color-mix(in srgb, var(--gleam-accent) 16%, transparent) 42%,
        transparent 72%
      );
      filter: blur(8px);
      will-change: transform;
      opacity: ${showSheen ? resolvedSheenOpacity : 0};
    }

    .${scope}-content {
      z-index: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: inherit;
    }

    .${scope}-content::before {
      --size: calc(100% + 1.5rem);
      width: var(--size);
      height: var(--size);
      border-radius: inherit;
      box-shadow: inset 0 -1ex 2.4rem 4px color-mix(in srgb, var(--gleam-accent) ${Math.round(palette.breatheAlpha * 75)}%, transparent);
      filter: blur(8px);
      opacity: 0;
      transition: opacity var(--transition);
      animation: calc(var(--duration) * 2) breathe-${instanceId} linear infinite;
    }

    .${scope},
    .${scope}::before,
    .${scope}::after {
      animation:
        var(--animation) var(--duration),
        var(--animation) calc(var(--duration) / 0.4) reverse paused;
      animation-composition: add;
    }

    .${scope}:not(:disabled):is(:hover, :focus-visible) {
      --gradient-percent-${instanceId}: 22%;
      --gradient-angle-offset-${instanceId}: 95deg;
      --gradient-shine-${instanceId}: var(--gleam-accent-soft);
      box-shadow:
        inset 0 0 0 1px var(--gleam-inset),
        inset 0 0 20px -2px color-mix(in srgb, var(--gleam-accent) 28%, transparent),
        0 8px 26px -10px color-mix(in srgb, var(--gleam-accent) 42%, transparent);
    }

    .${scope}:not(:disabled):is(:hover, :focus-visible),
    .${scope}:not(:disabled):is(:hover, :focus-visible)::before,
    .${scope}:not(:disabled):is(:hover, :focus-visible)::after {
      animation-play-state: running;
    }

    .${scope}:not(:disabled):is(:hover, :focus-visible) .${scope}-content::before {
      opacity: 1;
    }

    .${scope}:focus-visible {
      outline: 2px solid var(--gleam-accent);
      outline-offset: 3px;
    }

    @keyframes gradient-angle-${instanceId} {
      to {
        --gradient-angle-${instanceId}: 360deg;
      }
    }

    @keyframes shimmer-${instanceId} {
      to {
        rotate: 360deg;
      }
    }

    @keyframes breathe-${instanceId} {
      from,
      to {
        scale: 1;
      }
      50% {
        scale: 1.18;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .${scope},
      .${scope}::before,
      .${scope}::after,
      .${scope}-content::before {
        animation: none !important;
      }

      .${scope}:is(:hover, :focus-visible),
      .${scope}:is(:hover, :focus-visible)::before,
      .${scope}:is(:hover, :focus-visible)::after {
        animation-play-state: paused !important;
      }

      .${scope}:is(:hover, :focus-visible) .${scope}-content::before {
        opacity: 0;
      }

      .${scope} {
        transition: none;
      }
    }
  `

  const content = <span className={`${scope}-content`}>{children ?? label}</span>
  const computedAriaLabel = ariaLabel ?? label
  const interactiveMotion =
    disabled || reducedMotion
      ? {}
      : {
          whileHover: { scale: size === 'icon' ? 1.12 : 1.045, y: -2 },
          whileTap: { scale: size === 'icon' ? 0.87 : 0.92, y: 1.5 },
          transition: BUTTON_SPRING
        }

  if (href) {
    return (
      <>
        <style>{css}</style>
        <m.a
          href={href}
          target={target}
          rel={rel}
          title={title}
          onClick={onClick}
          className={`${scope} ${className}`.trim()}
          aria-label={computedAriaLabel}
          data-reduced-motion={reducedMotion ? 'true' : undefined}
          {...interactiveMotion}
        >
          {content}
        </m.a>
      </>
    )
  }

  return (
    <>
      <style>{css}</style>
      <m.button
        type={type}
        disabled={disabled}
        title={title}
        className={`${scope} ${className}`.trim()}
        onClick={onClick}
        aria-label={computedAriaLabel}
        data-reduced-motion={reducedMotion ? 'true' : undefined}
        {...interactiveMotion}
      >
        {content}
      </m.button>
    </>
  )
}

export default ShinyButton
