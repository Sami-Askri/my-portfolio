import type { IconKey } from "@/content/site";

const PATHS: Record<IconKey, string> = {
  buddy:
    '<rect x="5" y="7" width="14" height="11" rx="3"/><path d="M12 7V4"/><circle cx="12" cy="3.4" r="1"/><path d="M9.5 11.5v2M14.5 11.5v2M3 12.5h2M19 12.5h2"/>',
  shield:
    '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  blocks:
    '<rect x="3" y="4" width="7" height="6" rx="1"/><rect x="14" y="4" width="7" height="6" rx="1"/><rect x="8.5" y="15" width="7" height="6" rx="1"/><path d="M10 7h4M6.5 10v3.5h2M17.5 10v3.5h-2"/>',
  states:
    '<circle cx="6" cy="12" r="3"/><circle cx="18" cy="12" r="3"/><path d="M8.5 10c2-2.4 5-2.4 7 0M15.5 14c-2 2.4-5 2.4-7 0"/><path d="M14 8.6l1.6 1.4-2 .6"/>',
  phone:
    '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M12 16c-2.2-1-2.6-3.7-.4-6.3 2.6.6 3 3.6.4 6.3z"/><path d="M11 18.8h2"/>',
  candles:
    '<path d="M6 3v4M6 15v5M12 6v3M12 17v4M18 2v3M18 13v4"/><rect x="4" y="7" width="4" height="8" rx="1"/><rect x="10" y="9" width="4" height="8" rx="1"/><rect x="16" y="5" width="4" height="8" rx="1"/>',
  bike: '<circle cx="5.5" cy="16" r="3.5"/><circle cx="18.5" cy="16" r="3.5"/><path d="M5.5 16l4-7h5.5l3.5 7M9.5 9l3 7h-7M13 5.5h3l-1 3.5"/>',
  house:
    '<path d="M3 11l8-7 8 7"/><path d="M5 9.5V19h6"/><circle cx="16.5" cy="15.5" r="3"/><path d="M18.7 17.7L21 20"/>',
  wallet:
    '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3"/><path d="M4 7.5V17a2 2 0 0 0 2 2h14V8H6.5"/><circle cx="16.5" cy="13.5" r="1.1"/>',
  flask:
    '<path d="M9.5 3h5M10.5 3v6L5 18.5A1.7 1.7 0 0 0 6.5 21h11a1.7 1.7 0 0 0 1.5-2.5L13.5 9V3"/><path d="M8 16l2.5-2 2 1.5L16 13"/>',
  robot:
    '<rect x="6" y="6" width="12" height="7" rx="1.5"/><path d="M9 6V4h6v2"/><rect x="3" y="14" width="18" height="6" rx="3"/><circle cx="7.5" cy="17" r="1"/><circle cx="12" cy="17" r="1"/><circle cx="16.5" cy="17" r="1"/>',
};

/** Raw SVG markup, for code that builds DOM imperatively (the 3D hero labels). */
export const iconSvg = (k: IconKey) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[k]}</svg>`;

export default function Icon({
  name,
  className,
}: {
  name: IconKey;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      // Static, trusted markup defined above.
      // biome-ignore lint/security/noDangerouslySetInnerHtml: constant icon paths
      dangerouslySetInnerHTML={{ __html: PATHS[name] }}
    />
  );
}
