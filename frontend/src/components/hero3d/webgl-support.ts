/**
 * Cheap synchronous check for WebGL support, run once before we ever try to mount the
 * React Three Fiber <Canvas>. Some environments (old browsers, certain headless/CI setups,
 * disabled hardware acceleration) don't support WebGL at all — in that case we skip straight
 * to the 2D SVG hero fallback instead of letting Three.js throw.
 */
export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}
