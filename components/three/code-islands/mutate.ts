// Three.js objects change in place, many of them every frame. React's compiler treats what a hook
// returns as frozen and refuses an assignment to it; a call to a plain function is how a scene
// says that it changes such an object on purpose.
export function assign<T extends object>(target: T, values: Partial<T>): void {
  Object.assign(target, values);
}

// Moves a shader's clock on.
export function advance(uniform: { value: number }, seconds: number): void {
  uniform.value += Math.min(seconds, 0.1);
}
