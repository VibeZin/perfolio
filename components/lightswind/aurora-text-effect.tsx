"use client";

import React, { useRef, useState, useEffect } from "react";
import { cn } from "@/lib/utils";

export interface AuroraTextEffectProps {
  text: string;
  className?: string;
  textClassName?: string;
  fontSize?: string;
  colors?: {
    first?: string;
    second?: string;
    third?: string;
    fourth?: string;
  };
  blurAmount?:
    | "blur-none"
    | "blur-sm"
    | "blur-md"
    | "blur-lg"
    | "blur-xl"
    | "blur-2xl"
    | "blur-3xl"
    | string;
  animationSpeed?: {
    border?: number;
    first?: number;
    second?: number;
    third?: number;
    fourth?: number;
  };
}

const TAILWIND_COLOR_MAP: Record<string, string> = {
  "bg-cyan-300": "#67e8f9",
  "bg-cyan-400": "#22d3ee",
  "bg-sky-200": "#bae6fd",
  "bg-sky-300": "#7dd3fc",
  "bg-sky-400": "#38bdf8",
  "bg-amber-300": "#fcd34d",
  "bg-amber-400": "#fbbf24",
  "bg-yellow-300": "#fde047",
  "bg-yellow-400": "#facc15",
  "bg-green-400": "#4ade80",
  "bg-indigo-300": "#a5b4fc",
  "bg-indigo-400": "#818cf8",
  "bg-indigo-500": "#6366f1",
  "bg-blue-400": "#60a5fa",
  "bg-blue-500": "#3b82f6",
  "bg-rose-400": "#fb7185",
  "bg-rose-500": "#f43f5e",
  "bg-red-500": "#ef4444",
  "bg-purple-400": "#c084fc",
  "bg-primarylw": "#8b5cf6",
  "bg-pink-400": "#f472b6",
  "bg-white": "#ffffff",
};

function resolveColor(color: string | undefined, fallback: string): string {
  if (!color) return fallback;
  return TAILWIND_COLOR_MAP[color] ?? color;
}

export function AuroraTextEffect({
  text,
  className,
  textClassName,
  fontSize = "clamp(3rem, 8vw, 7rem)",
  colors = {
    first: "#F1F5F9",
    second: "#BAE6FD",
    third: "#60A5FA",
    fourth: "#3B82F6",
  },
  animationSpeed = {
    border: 6,
    first: 9,
    second: 9,
    third: 9,
    fourth: 9,
  },
}: AuroraTextEffectProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { rootMargin: "250px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const c1 = resolveColor(colors.first, "#F1F5F9");
  const c2 = resolveColor(colors.second, "#BAE6FD");
  const c3 = resolveColor(colors.third, "#60A5FA");
  const c4 = resolveColor(colors.fourth, "#3B82F6");

  const duration = Math.max(animationSpeed.first ?? 9, 5);

  const keyframes = `
    @keyframes aurora-blobs-drift {
      0% {
        background-position: 0% 15%, 100% 10%, 85% 95%, 15% 85%, 0% 0%;
      }
      25% {
        background-position: 85% 25%, 20% 80%, 10% 35%, 80% 15%, 0% 0%;
      }
      50% {
        background-position: 65% 95%, 5% 25%, 45% 5%, 95% 75%, 0% 0%;
      }
      75% {
        background-position: 10% 70%, 75% 90%, 95% 50%, 25% 25%, 0% 0%;
      }
      100% {
        background-position: 0% 15%, 100% 10%, 85% 95%, 15% 85%, 0% 0%;
      }
    }
  `;

  return (
    <div
      ref={containerRef}
      className={cn(
        "bg-transparent flex items-center justify-center",
        className
      )}
    >
      <style>{keyframes}</style>
      <div className="text-center relative inline-block">
        {/* Slight outer obsidian outline behind the gradient so thin serif strokes stay crisp */}
        <span
          aria-hidden="true"
          className={cn(
            "font-semibold tracking-tight absolute inset-0 select-none pointer-events-none",
            textClassName
          )}
          style={{
            fontSize,
            fontVariationSettings: '"wdth" 125',
            WebkitTextStroke: "2px rgba(6, 8, 14, 0.85)",
            WebkitTextFillColor: "transparent",
            color: "transparent",
          }}
        >
          {text}
        </span>

        <span
          className={cn(
            "font-semibold tracking-tight relative z-10 inline-block select-none",
            textClassName
          )}
          style={{
            fontSize,
            fontVariationSettings: '"wdth" 125',
            backgroundImage: [
              `radial-gradient(circle at 50% 50%, ${c1} 0%, transparent 56%)`,
              `radial-gradient(circle at 50% 50%, ${c2} 0%, transparent 58%)`,
              `radial-gradient(circle at 50% 50%, ${c3} 0%, transparent 56%)`,
              `radial-gradient(circle at 50% 50%, ${c4} 0%, transparent 52%)`,
              `linear-gradient(125deg, ${c2} 0%, ${c1} 45%, ${c3} 100%)`,
            ].join(", "),
            backgroundSize: "165% 180%, 175% 175%, 165% 180%, 155% 170%, 100% 100%",
            backgroundRepeat: "no-repeat",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
            color: "transparent",
            filter:
              "drop-shadow(0 2px 4px rgba(6, 8, 14, 1)) drop-shadow(0 6px 20px rgba(6, 8, 14, 0.92)) drop-shadow(0 0 26px rgba(96, 165, 250, 0.28))",
            animation: `aurora-blobs-drift ${duration}s ease-in-out infinite`,
            animationPlayState: isInView ? "running" : "paused",
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
}
