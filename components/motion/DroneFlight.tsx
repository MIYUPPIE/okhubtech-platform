"use client";

/**
 * A quadcopter, seen from above, flying the 4IR Bootcamp's gate course:
 * the dashed route draws itself in, then the drone laps it, banking into
 * each turn, rotors spinning, its shadow breathing with the altitude.
 *
 * Driven by one motion value (lap progress, 0 to 1). Each frame reads the
 * point and heading on the SVG route with getPointAtLength, so the drone
 * always follows the drawn line exactly. No React re-render per frame.
 *
 * Pauses off screen. Reduced motion: a still drone parked on the route, the
 * route drawn, nothing moves. Decorative: aria-hidden, the caption carries
 * the meaning.
 */

import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useEffect, useId, useRef } from "react";

/** A closed loop through three gates; each gate sits where the route runs level. */
const ROUTE =
  "M40,230 C80,150 100,110 150,110 S260,190 300,190 S380,80 420,80 S470,180 400,240 S120,290 40,230 Z";
const GATES: readonly (readonly [number, number])[] = [
  [150, 110],
  [300, 190],
  [420, 80],
];
const LAP_SECONDS = 11;
/** Where the still drone parks for reduced motion: just past the first gate. */
const PARKED = 0.27;

const ink = "fill-[#0e0e0e] dark:fill-white";
const inkStroke = "stroke-[#0e0e0e] dark:stroke-white";

function Rotor({ x, y, spin, active }: { x: number; y: number; spin: 1 | -1; active: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="12" className="fill-black/[0.05] stroke-black/20 dark:fill-white/[0.07] dark:stroke-white/25" strokeWidth="1" />
      <motion.g
        animate={active ? { rotate: 360 * spin } : { rotate: 0 }}
        transition={active ? { duration: 0.16, repeat: Infinity, ease: "linear" } : { duration: 0 }}
      >
        <line x1="-11" y1="0" x2="11" y2="0" className={inkStroke} strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
      </motion.g>
      <circle r="2.4" className={ink} />
    </g>
  );
}

export default function DroneFlight({ caption, className }: { caption?: string; className?: string }) {
  const reduce = useReducedMotion() ?? false;
  const blurId = `drone-shadow-${useId().replace(/:/g, "")}`;
  const wrap = useRef<HTMLDivElement>(null);
  const route = useRef<SVGPathElement>(null);
  const inView = useInView(wrap, { margin: "-10% 0px" });
  const active = inView && !reduce;

  const progress = useMotionValue(PARKED);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const heading = useMotionValue(0);
  const bank = useMotionValue(0);
  // Altitude breathes twice a lap: the shadow grows and fades as it climbs.
  const shadowScale = useTransform(progress, (p) => 0.92 + 0.1 * Math.sin(p * Math.PI * 4));
  const shadowOpacity = useTransform(progress, (p) => 0.22 - 0.07 * Math.sin(p * Math.PI * 4));
  const droneScale = useTransform(progress, (p) => 1 + 0.05 * Math.sin(p * Math.PI * 4));
  // Seen from above, a roll into a turn foreshortens the frame across its width.
  const roll = useTransform(bank, (b) => 1 - Math.abs(b) / 90);

  // Place the drone on the route for a given progress.
  useEffect(() => {
    const path = route.current;
    if (path === null) return;
    const length = path.getTotalLength();
    let last = 0;
    const place = (p: number) => {
      const d = (((p % 1) + 1) % 1) * length;
      const a = path.getPointAtLength(d);
      const b = path.getPointAtLength((d + 2) % length);
      const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      // Bank into turns: lean by how fast the heading is changing.
      let turn = angle - last;
      if (turn > 180) turn -= 360;
      if (turn < -180) turn += 360;
      last = angle;
      x.set(a.x);
      y.set(a.y);
      heading.set(angle + 90);
      // Eased, so the lean builds into a turn and settles out of it.
      const target = Math.max(-14, Math.min(14, turn * 8));
      bank.set(bank.get() * 0.85 + target * 0.15);
    };
    place(progress.get());
    return progress.on("change", place);
  }, [progress, x, y, heading, bank]);

  // Fly laps while on screen.
  useEffect(() => {
    if (!active) return;
    const from = progress.get() % 1;
    const controls = animate(progress, from + 1, {
      duration: LAP_SECONDS,
      ease: "linear",
      repeat: Infinity,
      repeatType: "loop",
    });
    return () => controls.stop();
  }, [active, progress]);

  return (
    <figure ref={wrap} className={className}>
      <svg viewBox="0 0 480 300" className="h-auto w-full overflow-visible" aria-hidden="true" focusable="false">
        <defs>
          <filter id={blurId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        {/* the route */}
        <path ref={route} d={ROUTE} fill="none" className="stroke-black/25 dark:stroke-white/25" strokeWidth="1.5" strokeDasharray="5 7" />
        {/* the ink that traces the route in. Always rendered, so the server
            HTML and the first client render match whatever the motion setting. */}
        <motion.path
          d={ROUTE}
          fill="none"
          className={inkStroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.9 }}
          animate={reduce ? { pathLength: 1, opacity: 0 } : inView ? { pathLength: 1, opacity: 0 } : { pathLength: 0, opacity: 0.9 }}
          transition={
            reduce ? { duration: 0 } : { pathLength: { duration: 1.6, ease: [0.22, 1, 0.36, 1] }, opacity: { delay: 1.6, duration: 0.8 } }
          }
        />

        {/* the gates: two posts and a bar, numbered */}
        {GATES.map(([gx, gy], i) => (
          <g key={`${gx}-${gy}`} transform={`translate(${gx} ${gy})`}>
            <line x1="0" y1="-20" x2="0" y2="20" className="stroke-black/30 dark:stroke-white/30" strokeWidth="1" strokeDasharray="2 3" />
            <rect x="-4" y="-24" width="8" height="8" rx="2" className={ink} />
            <rect x="-4" y="16" width="8" height="8" rx="2" className={ink} />
            <text x="0" y="-32" textAnchor="middle" className="fill-black/55 font-sans text-xs font-semibold dark:fill-white/55">
              {`G${i + 1}`}
            </text>
          </g>
        ))}

        {/* the drone */}
        <motion.g style={{ x, y }}>
          <motion.ellipse
            cx="10"
            cy="22"
            rx="20"
            ry="17"
            filter={`url(#${blurId})`}
            className="fill-black dark:fill-black"
            style={{ scale: shadowScale, opacity: shadowOpacity }}
          />
          <motion.g style={{ rotate: heading, scale: droneScale }}>
            <motion.g style={{ scaleX: roll }}>
              {/* arms */}
              <line x1="-18" y1="-18" x2="18" y2="18" className={inkStroke} strokeWidth="4" strokeLinecap="round" />
              <line x1="18" y1="-18" x2="-18" y2="18" className={inkStroke} strokeWidth="4" strokeLinecap="round" />
              <Rotor x={-18} y={-18} spin={1} active={active} />
              <Rotor x={18} y={-18} spin={-1} active={active} />
              <Rotor x={-18} y={18} spin={-1} active={active} />
              <Rotor x={18} y={18} spin={1} active={active} />
              {/* body, camera at the front (up = direction of travel) */}
              <rect x="-8" y="-11" width="16" height="22" rx="5" className={ink} />
              <circle cy="-7" r="2.6" className="fill-white dark:fill-[#0e0e0e]" />
              {/* navigation lights: green front, red rear, blinking */}
              <motion.circle
                cx="-5"
                cy="9"
                r="1.6"
                fill="#e5484d"
                animate={active ? { opacity: [1, 0.15, 1] } : { opacity: 1 }}
                transition={{ duration: 1.1, repeat: active ? Infinity : 0 }}
              />
              <motion.circle
                cx="5"
                cy="9"
                r="1.6"
                fill="#e5484d"
                animate={active ? { opacity: [0.15, 1, 0.15] } : { opacity: 1 }}
                transition={{ duration: 1.1, repeat: active ? Infinity : 0 }}
              />
              <circle cx="-4" cy="-10.5" r="1.4" fill="#30a46c" />
              <circle cx="4" cy="-10.5" r="1.4" fill="#30a46c" />
            </motion.g>
          </motion.g>
        </motion.g>
      </svg>
      {caption !== undefined && (
        <figcaption className="mt-3 text-sm text-black/55 dark:text-white/55">{caption}</figcaption>
      )}
    </figure>
  );
}
