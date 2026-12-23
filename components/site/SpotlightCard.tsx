import type { ComponentPropsWithoutRef } from "react";

/**
 * The site's one card: white on the paper ground, a hairline border that
 * darkens on hover or keyboard focus. No glow, no shadow. Renders a <div>;
 * wrap it in a Link for a clickable card. (The name is kept from the earlier
 * spotlight version so no page has to change its import.)
 */
export default function SpotlightCard({ className = "", children, ...rest }: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={`rounded-xl border border-[#d6d6d1] bg-white p-7 transition-colors group-hover:border-[#0e0e0e] group-focus-visible:border-[#0e0e0e] dark:border-white/10 dark:bg-[#141414] dark:group-hover:border-white/50 dark:group-focus-visible:border-white/50 ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
