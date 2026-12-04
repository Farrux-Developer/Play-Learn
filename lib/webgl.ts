// The parts of a canvas that are needed, so that tests can pass a stand-in.
export type ProbeCanvas = {
  getContext: (contextId: "webgl2") => {
    getExtension: (name: "WEBGL_lose_context") => { loseContext: () => void } | null;
  } | null;
};

// Three.js renders with WebGL 2 only. A throwaway canvas answers whether this browser offers it.
export function supportsWebGL2(
  createCanvas: () => ProbeCanvas = () => document.createElement("canvas"),
): boolean {
  try {
    const context = createCanvas().getContext("webgl2");
    // Browsers allow only a few live contexts, so give this one back at once.
    context?.getExtension("WEBGL_lose_context")?.loseContext();

    return context !== null;
  } catch {
    return false;
  }
}
