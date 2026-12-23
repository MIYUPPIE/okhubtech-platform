"use client";

/**
 * The Engineering Family Challenge in one picture: four seats (engineer,
 * technologist, technician, craftsman) at the corners, each line drawing in
 * towards the middle in turn, and once all four have arrived the machine in
 * the middle starts to turn. Work keeps flowing in along the lines as small
 * pulses, one cadre after another.
 *
 * Reduced motion: the finished picture, still. The labels are real SVG text
 * and the figure has a text alternative, so it reads without the motion.
 */

import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef } from "react";

type Seat = { label: string; x: number; y: number; anchor: "start" | "end"; ly: number };

const C = { x: 240, y: 170 };
const SEATS: readonly Seat[] = [
  { label: "Engineer", x: 70, y: 60, anchor: "start", ly: -22 },
  { label: "Technologist", x: 410, y: 60, anchor: "end", ly: -22 },
  { label: "Technician", x: 70, y: 280, anchor: "start", ly: 34 },
  { label: "Craftsman", x: 410, y: 280, anchor: "end", ly: 34 },
];

/** A twelve-tooth gear as one path, centred on 0,0. */
function gearPath(teeth: number, outer: number, inner: number): string {
  const step = (Math.PI * 2) / teeth;
  const pts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const corners = [
      [a - step * 0.25, inner],
      [a - step * 0.12, outer],
      [a + step * 0.12, outer],
      [a + step * 0.25, inner],
    ] as const;
    for (const [ang, r] of corners) pts.push(`${(Math.cos(ang) * r).toFixed(2)},${(Math.sin(ang) * r).toFixed(2)}`);
  }
  return `M${pts.join(" L")} Z`;
}
const GEAR = gearPath(12, 40, 32);

const ink = "fill-[#0e0e0e] dark:fill-white";
const inkStroke = "stroke-[#0e0e0e] dark:stroke-white";
const DRAW = 0.9;
const STAGGER = 0.35;
const ARRIVED = STAGGER * (SEATS.length - 1) + DRAW;

export default function FamilyAssembly({ className }: { className?: string }) {
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const play = inView && !reduce;
  const done = reduce || inView;

  return (
    <figure ref={ref} className={className}>
      <svg
        viewBox="0 0 480 340"
        className="h-auto w-full"
        role="img"
        aria-label="Four seats, engineer, technologist, technician and craftsman, joined to one working machine"
      >
        {SEATS.map((s, i) => (
          <g key={s.label}>
            {/* the hairline the work travels along */}
            <motion.line
              x1={s.x}
              y1={s.y}
              x2={C.x}
              y2={C.y}
              className="stroke-black/30 dark:stroke-white/30"
              strokeWidth="1.5"
              initial={false}
              animate={{ pathLength: done ? 1 : 0 }}
              transition={play ? { duration: DRAW, delay: i * STAGGER, ease: [0.22, 1, 0.36, 1] } : { duration: 0 }}
            />
            {/* a pulse of work flowing in, cadre by cadre */}
            {play ? (
              <motion.circle
                r="3.5"
                className={ink}
                initial={{ cx: s.x, cy: s.y, opacity: 0 }}
                animate={{ cx: [s.x, C.x], cy: [s.y, C.y], opacity: [0, 1, 1, 0] }}
                transition={{
                  duration: 1.6,
                  delay: ARRIVED + 0.4 + i * 0.4,
                  repeat: Infinity,
                  repeatDelay: 0.4 * SEATS.length,
                  ease: "easeInOut",
                  opacity: { times: [0, 0.15, 0.8, 1], duration: 1.6, delay: ARRIVED + 0.4 + i * 0.4, repeat: Infinity, repeatDelay: 0.4 * SEATS.length },
                }}
              />
            ) : null}
            {/* the seat */}
            <motion.g
              initial={false}
              animate={{ scale: done ? 1 : 0.6, opacity: done ? 1 : 0 }}
              transition={play ? { type: "spring", stiffness: 260, damping: 18, delay: i * STAGGER } : { duration: 0 }}
              style={{ originX: `${s.x}px`, originY: `${s.y}px` }}
            >
              <circle cx={s.x} cy={s.y} r="16" className="fill-white stroke-[#0e0e0e] dark:fill-[#141414] dark:stroke-white" strokeWidth="2" />
              <circle cx={s.x} cy={s.y} r="5" className={ink} />
              <text
                x={s.x + (s.anchor === "start" ? -16 : 16)}
                y={s.y + s.ly}
                textAnchor={s.anchor}
                className="fill-[#0e0e0e] font-sans text-[15px] font-semibold dark:fill-white"
              >
                {s.label}
              </text>
            </motion.g>
          </g>
        ))}

        {/* the machine: turns once the whole family has arrived */}
        <g transform={`translate(${C.x} ${C.y})`}>
          <motion.g
            initial={false}
            animate={{ scale: done ? 1 : 0.4, opacity: done ? 1 : 0 }}
            transition={play ? { type: "spring", stiffness: 200, damping: 14, delay: ARRIVED - 0.2 } : { duration: 0 }}
          >
            <motion.path
              d={GEAR}
              className={ink}
              animate={play ? { rotate: 360 } : { rotate: 0 }}
              transition={play ? { duration: 14, ease: "linear", repeat: Infinity, delay: ARRIVED } : { duration: 0 }}
            />
            <circle r="17" className="fill-white dark:fill-[#0b0b0b]" />
            <circle r="6" className={inkStroke} fill="none" strokeWidth="2" />
          </motion.g>
          <text y="66" textAnchor="middle" className="fill-black/60 font-sans text-[14px] font-medium dark:fill-white/60">
            One working machine
          </text>
        </g>
      </svg>
    </figure>
  );
}
