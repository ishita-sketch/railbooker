import { Canvas } from '@react-three/fiber';
import TrainScene from './TrainScene';

/**
 * Isolated in its own file (rather than inlined in Hero3DScene) so the `React.lazy()` import
 * boundary sits right at the Three.js/R3F usage — everything above this point in the tree is
 * plain React/DOM, so only the homepage actually downloads the three.js + fiber + drei bundle.
 */
export default function TrainCanvas() {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 1.55, 7], fov: 42 }} gl={{ antialias: true }}>
      <TrainScene />
    </Canvas>
  );
}
