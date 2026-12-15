/** Resolve the CSS palette for canvas/WebGL, which cannot consume var(). */
export function designColor(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim()
}
