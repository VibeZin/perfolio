"use client";

import React, { useState, useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValueEvent,
  MotionValue,
} from "framer-motion";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar } from "lucide-react";

export interface TimelineEvent {
  id?: string;
  year: string;
  title: string;
  subtitle?: string;
  description?: string;
  badge?: string;
  badgeVariant?: "active" | "completed";
  tags?: string[];
  icon?: React.ReactNode;
  color?: string;
}

export interface ScrollTimelineProps {
  events: TimelineEvent[];
  title?: string;
  subtitle?: string;
  showHeader?: boolean;
  animationOrder?: "sequential" | "staggered" | "simultaneous";
  cardAlignment?: "alternating" | "left" | "right";
  lineColor?: string;
  activeColor?: string;
  progressIndicator?: boolean;
  cardVariant?: "default" | "elevated" | "outlined" | "filled";
  cardEffect?: "none" | "glow" | "shadow" | "bounce";
  parallaxIntensity?: number;
  progressLineWidth?: number;
  progressLineCap?: "round" | "square";
  dateFormat?: "text" | "badge";
  className?: string;
  revealAnimation?: "fade" | "slide" | "scale" | "flip" | "none";
  connectorStyle?: "dots" | "line" | "dashed";
  perspective?: boolean;
  darkMode?: boolean;
  smoothScroll?: boolean;
}

interface TimelineItemProps {
  event: TimelineEvent;
  index: number;
  activeIndex: number;
  smoothProgress: MotionValue<number>;
  parallaxIntensity: number;
  cardAlignment: "alternating" | "left" | "right";
  animationOrder: "sequential" | "staggered" | "simultaneous";
  revealAnimation: "fade" | "slide" | "scale" | "flip" | "none";
  cardVariant: "default" | "elevated" | "outlined" | "filled";
  cardEffect: "none" | "glow" | "shadow" | "bounce";
  dateFormat: "text" | "badge";
  perspective: boolean;
}

function TimelineItem({
  event,
  index,
  activeIndex,
  smoothProgress,
  parallaxIntensity,
  cardAlignment,
  animationOrder,
  revealAnimation,
  cardVariant,
  cardEffect,
  dateFormat,
  perspective,
}: TimelineItemProps) {
  const yOffset = useTransform(
    smoothProgress,
    [0, 1],
    [parallaxIntensity * 60, -parallaxIntensity * 60]
  );

  const baseDelay =
    animationOrder === "simultaneous"
      ? 0
      : animationOrder === "staggered"
      ? index * 0.12
      : index * 0.2;

  const initialStates = {
    fade: { opacity: 0, y: 24 },
    slide: {
      x:
        cardAlignment === "left"
          ? -60
          : cardAlignment === "right"
          ? 60
          : index % 2 === 0
          ? -60
          : 60,
      opacity: 0,
    },
    scale: { scale: 0.9, opacity: 0 },
    flip: { rotateY: 90, opacity: 0 },
    none: { opacity: 1 },
  };

  const variantClasses = {
    default: "glow-card glass border border-border/60",
    elevated: "glow-card glass border border-border/60 shadow-glow",
    outlined: "bg-surface/40 backdrop-blur-xl border border-accent/35",
    filled: "bg-surface/75 backdrop-blur-xl border border-border/70",
  };

  const effectClasses = {
    none: "",
    glow: "hover:border-accent/60 hover:shadow-[0_0_32px_rgba(37,78,145,0.35)]",
    shadow: "hover:shadow-lg hover:-translate-y-1",
    bounce: "hover:scale-[1.02] active:scale-[0.98]",
  };

  const alignmentClassesDesktop =
    cardAlignment === "alternating"
      ? index % 2 === 0
        ? "lg:mr-[calc(50%+28px)]"
        : "lg:ml-[calc(50%+28px)]"
      : cardAlignment === "left"
      ? "lg:mr-auto lg:ml-0"
      : "lg:ml-auto lg:mr-0";

  const isActive = index <= activeIndex;

  return (
    <div
      className={cn(
        "relative flex items-center mb-14 lg:mb-20 py-2",
        "flex-col lg:flex-row pl-11 lg:pl-0",
        cardAlignment === "alternating"
          ? index % 2 === 0
            ? "lg:justify-start"
            : "lg:flex-row-reverse lg:justify-start"
          : cardAlignment === "left"
          ? "lg:justify-start"
          : "lg:flex-row-reverse lg:justify-start"
      )}
    >
      {/* Timeline Node Dot */}
      <div
        className={cn(
          "absolute top-8 lg:top-1/2 lg:-translate-y-1/2 z-30",
          "left-4 lg:left-1/2 -translate-x-1/2"
        )}
      >
        <motion.div
          className={cn(
            "w-5 h-5 rounded-full border-2 bg-void flex items-center justify-center transition-colors duration-300",
            isActive
              ? "border-amber-400 shadow-[0_0_14px_rgba(251,191,36,0.75)]"
              : "border-border bg-surface"
          )}
          animate={
            isActive
              ? {
                  scale: [1, 1.25, 1],
                  boxShadow: [
                    "0 0 6px rgba(251,191,36,0.4)",
                    "0 0 18px rgba(251,191,36,0.85)",
                    "0 0 6px rgba(251,191,36,0.4)",
                  ],
                }
              : {}
          }
          transition={{
            duration: 2.2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <span
            className={cn(
              "w-2 h-2 rounded-full transition-colors duration-300",
              isActive ? "bg-amber-400" : "bg-frost/40"
            )}
          />
        </motion.div>
      </div>

      {/* Timeline Card */}
      <motion.div
        className={cn(
          "relative z-30 rounded-[24px] transition-all duration-300 w-full lg:w-[calc(50%-44px)]",
          variantClasses[cardVariant],
          effectClasses[cardEffect],
          alignmentClassesDesktop,
          perspective && "hover:[transform:perspective(900px)_rotateX(1deg)]"
        )}
        initial={initialStates[revealAnimation]}
        whileInView={{
          opacity: 1,
          y: 0,
          x: 0,
          scale: 1,
          rotateY: 0,
          transition: {
            duration: 0.65,
            delay: baseDelay,
            ease: [0.16, 1, 0.3, 1],
          },
        }}
        viewport={{ once: true, margin: "-80px" }}
        style={parallaxIntensity > 0 ? { y: yOffset } : undefined}
      >
        <Card className="bg-transparent border-0 shadow-none text-ink">
          <CardContent className="p-6 sm:p-7">
            {/* Top row: Year badge + Status pill */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              {dateFormat === "badge" ? (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-void/60 border border-border/70">
                  {event.icon || (
                    <Calendar className="h-3.5 w-3.5 text-amber-400" />
                  )}
                  <span
                    className={cn(
                      "font-syne text-xs font-bold tracking-wider uppercase",
                      event.color ? event.color : "text-amber-400"
                    )}
                  >
                    {event.year}
                  </span>
                </div>
              ) : (
                <p className="font-syne text-base font-bold text-amber-400">
                  {event.year}
                </p>
              )}

              {event.badge && (
                <span
                  className={cn(
                    "font-dmSans font-semibold text-[11px] px-3 py-1 rounded-full uppercase tracking-widest leading-none border",
                    event.badgeVariant === "active"
                      ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-400"
                      : "bg-void/40 border-border/70 text-frost"
                  )}
                >
                  {event.badge}
                </span>
              )}
            </div>

            <h3 className="font-syne text-xl sm:text-2xl font-bold tracking-tight text-ink mb-1">
              {event.title}
            </h3>

            {event.subtitle && (
              <p className="font-dmSans text-sm font-medium text-sky-300/90">
                {event.subtitle}
              </p>
            )}

            {event.description && (
              <p className="font-dmSans text-sm sm:text-base text-frost/90 leading-relaxed mt-3">
                {event.description}
              </p>
            )}

            {event.tags && event.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-border/40">
                {event.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-dmSans font-medium text-[11px] text-frost bg-void/45 border border-border/80 px-2.5 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export const ScrollTimeline = ({
  events,
  title = "Timeline",
  subtitle = "Scroll to explore the journey",
  showHeader = true,
  animationOrder = "sequential",
  cardAlignment = "alternating",
  lineColor = "bg-border/60",
  progressIndicator = true,
  cardVariant = "default",
  cardEffect = "glow",
  parallaxIntensity = 0.15,
  progressLineWidth = 3,
  progressLineCap = "round",
  dateFormat = "badge",
  revealAnimation = "fade",
  className = "",
  connectorStyle = "line",
  perspective = false,
}: ScrollTimelineProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: scrollRef,
    offset: ["start 75%", "end 75%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    restDelta: 0.001,
  });

  const progressHeight = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const newIndex = Math.min(
      events.length - 1,
      Math.max(0, Math.floor(v * events.length))
    );
    if (newIndex !== activeIndex) {
      setActiveIndex(newIndex);
    }
  });

  return (
    <div
      ref={scrollRef}
      className={cn("relative w-full overflow-visible", className)}
    >
      {showHeader && (
        <div className="text-center py-12 px-4">
          <h2 className="font-syne text-3xl md:text-5xl font-bold text-ink mb-4">
            {title}
          </h2>
          <p className="font-dmSans text-lg text-frost max-w-2xl mx-auto">
            {subtitle}
          </p>
        </div>
      )}

      <div className="relative mx-auto pt-4 pb-8">
        <div className="relative mx-auto">
          {/* Base Track Line */}
          <div
            className={cn(
              "absolute top-0 h-full z-10 left-4 lg:left-1/2 -translate-x-1/2",
              lineColor,
              connectorStyle === "dots" && "rounded-full",
              connectorStyle === "dashed" &&
                "[mask-image:linear-gradient(to_bottom,black_33%,transparent_33%,transparent_66%,black_66%)] [mask-size:1px_12px]"
            )}
            style={{ width: progressLineWidth }}
          />

          {/* Animated Progress Line + Traveling Comet */}
          {progressIndicator && (
            <>
              <motion.div
                className="absolute top-0 z-10 left-4 lg:left-1/2 -translate-x-1/2"
                style={{
                  height: progressHeight,
                  width: progressLineWidth,
                  borderRadius: progressLineCap === "round" ? "9999px" : "0px",
                  background:
                    "linear-gradient(to bottom, #38BDF8, #254E91, #C9A84C, #FBBF24)",
                  boxShadow:
                    "0 0 14px rgba(56, 189, 248, 0.45), 0 0 24px rgba(201, 168, 76, 0.35)",
                }}
              />
              <motion.div
                className="absolute z-20 left-4 lg:left-1/2"
                style={{
                  top: progressHeight,
                  translateX: "-50%",
                  translateY: "-50%",
                }}
              >
                <motion.div
                  className="w-4 h-4 rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(251,191,36,0.95) 0%, rgba(56,189,248,0.55) 50%, rgba(37,78,145,0) 75%)",
                    boxShadow:
                      "0 0 14px 4px rgba(251, 191, 36, 0.65), 0 0 26px 8px rgba(56, 189, 248, 0.35)",
                  }}
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              </motion.div>
            </>
          )}

          {/* Timeline Entries */}
          <div className="relative z-20">
            {events.map((event, index) => (
              <TimelineItem
                key={event.id || index}
                event={event}
                index={index}
                activeIndex={activeIndex}
                smoothProgress={smoothProgress}
                parallaxIntensity={parallaxIntensity}
                cardAlignment={cardAlignment}
                animationOrder={animationOrder}
                revealAnimation={revealAnimation}
                cardVariant={cardVariant}
                cardEffect={cardEffect}
                dateFormat={dateFormat}
                perspective={perspective}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
