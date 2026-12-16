// What draws the site and is not this project's own: the 3D libraries, the icons and the fonts,
// with their licences. The footer shows it. There are no model, texture or sound files.

export const credits = [
  { name: "three.js", licence: "MIT", href: "https://github.com/mrdoob/three.js" },
  {
    name: "React Three Fiber",
    licence: "MIT",
    href: "https://github.com/pmndrs/react-three-fiber",
  },
  { name: "drei", licence: "MIT", href: "https://github.com/pmndrs/drei" },
  {
    name: "react-three-rapier",
    licence: "MIT",
    href: "https://github.com/pmndrs/react-three-rapier",
  },
  { name: "Rapier", licence: "Apache-2.0", href: "https://github.com/dimforge/rapier.js" },
  { name: "postprocessing", licence: "Zlib", href: "https://github.com/pmndrs/postprocessing" },
  { name: "N8AO", licence: "ISC", href: "https://github.com/N8python/n8ao" },
  { name: "Lucide", licence: "ISC", href: "https://github.com/lucide-icons/lucide" },
  { name: "Comfortaa", licence: "OFL 1.1", href: "https://fonts.google.com/specimen/Comfortaa" },
  { name: "Onest", licence: "OFL 1.1", href: "https://fonts.google.com/specimen/Onest" },
] as const;
