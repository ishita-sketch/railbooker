import { Suspense, lazy, useEffect, useState } from 'react';
import TrainHeroAnimation from '../hero/TrainHeroAnimation';
import WebGLErrorBoundary from './WebGLErrorBoundary';
import { isWebGLAvailable } from './webgl-support';

// Code-split: three.js + @react-three/fiber + drei only get downloaded when this actually
// mounts (i.e. only on the homepage), not as part of the app's main bundle.
const TrainCanvas = lazy(() => import('./TrainCanvas'));

/**
 * The full-bleed 3D hero background. Falls back to the existing 2D SVG train animation
 * (`TrainHeroAnimation`) in three cases: WebGL isn't available at all, the Canvas throws during
 * render (caught by WebGLErrorBoundary), or while the 3D bundle is still downloading (Suspense
 * fallback — the 2D version doubles as a lightweight "loading" placeholder so there's never a
 * blank hero).
 */
export default function Hero3DScene({ className }: { className?: string }) {
  const [webglSupported, setWebglSupported] = useState<boolean | null>(null);

  useEffect(() => {
    setWebglSupported(isWebGLAvailable());
  }, []);

  if (webglSupported === false) {
    return <TrainHeroAnimation className={className} />;
  }

  return (
    <div className={className}>
      <WebGLErrorBoundary fallback={<TrainHeroAnimation className="h-full" />}>
        <Suspense fallback={<TrainHeroAnimation className="h-full" />}>
          {webglSupported && <TrainCanvas />}
        </Suspense>
      </WebGLErrorBoundary>
    </div>
  );
}
