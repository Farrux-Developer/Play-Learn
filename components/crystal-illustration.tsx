// A flat crystal that grows with progress, for browsers that cannot show the 3D one.
export function CrystalIllustration({ progress }: { progress: number }) {
  // The same growth as the 3D crystal: from 0.8 of a size to 1.8.
  const scale = (0.8 + progress) / 1.8;

  return (
    <svg
      data-testid="crystal-illustration"
      viewBox="-60 -60 120 120"
      className="size-full fill-secondary"
      aria-hidden="true"
      focusable="false"
    >
      {/* Four facets, shaded by how much light each one catches. */}
      <g transform={`scale(${scale})`}>
        <path d="M0 -50L28 -8L0 6Z" />
        <path d="M0 -50L0 6L-28 -8Z" fillOpacity="0.8" />
        <path d="M-28 -8L0 6L0 50Z" fillOpacity="0.6" />
        <path d="M28 -8L0 50L0 6Z" fillOpacity="0.45" />
      </g>
    </svg>
  );
}
