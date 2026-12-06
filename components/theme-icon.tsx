import { useId } from "react";

const rays = Array.from({ length: 8 }, (_, index) => index * 45);

// One picture for the sun and the moon, drawn from the CSS variable `--theme-p`: 0 is the sun, 1
// the moon, and every value between is a step of the change. CSS gives the variable its value
// from the class of <html> (app/globals.css), so the icon is right before any script has run; the
// animation, once it has loaded, moves the variable through the values between.
//   - the body grows from a small disc to a full one,
//   - a disc slides in and cuts a crescent out of it,
//   - the rays turn, shrink and fade out.
export function ThemeIcon() {
  const maskId = useId().replaceAll(":", "");

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="size-6">
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="white" />
        <circle className="theme-icon-cut" cx="18" cy="6" r="7" fill="black" />
      </mask>
      <g mask={`url(#${maskId})`}>
        <circle className="theme-icon-body" cx="12" cy="12" r="9" fill="currentColor" />
      </g>
      <g className="theme-icon-rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        {rays.map((angle) => (
          <line key={angle} x1="12" y1="2" x2="12" y2="4.5" transform={`rotate(${angle} 12 12)`} />
        ))}
      </g>
    </svg>
  );
}
