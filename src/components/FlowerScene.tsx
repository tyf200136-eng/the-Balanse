import { Canvas } from "@react-three/fiber";
import { Environment, AdaptiveDpr } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { Suspense, useEffect, useRef, useState } from "react";
import Flower from "./Flower";
import { FlowerErrorBoundary } from "./FlowerErrorBoundary";

export type FlowerState = {
  x: number; // viewport units (-1..1)
  y: number;
  scale: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  openAmount: number;
  glow: number;
  opacity: number;
  cameraZ: number;
};

export const defaultFlowerState: FlowerState = {
  x: 0, y: 0, scale: 1, rotX: 0, rotY: 0, rotZ: 0,
  openAmount: 1, glow: 0, opacity: 1, cameraZ: 4,
};

/**
 * Fixed full-screen Canvas. Reads state from a ref each frame so
 * scroll-driven updates do not cause React re-renders.
 */
export default function FlowerScene({
  stateRef,
}: {
  stateRef: React.MutableRefObject<FlowerState>;
}) {
  const [mounted, setMounted] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
  }, []);

  if (!mounted) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-10"
      aria-hidden="true"
      style={{
        opacity: 1,
        transition: "opacity 0.6s ease",
      }}
      
    >
      <FlowerErrorBoundary>
      <Canvas
        dpr={[1, 1.6]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 4], fov: 35 }}
        style={{ background: "transparent" }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.55} color="#F8E4D6" />
          <directionalLight position={[3, 4, 5]} intensity={1.1} color="#FCE4D2" />
          <directionalLight position={[-3, -2, 2]} intensity={0.5} color="#E9BBB2" />
          <pointLight position={[2, 1, 2]} intensity={0.7} color="#F3D9C9" />
          <pointLight position={[-1.5, -1, 1.5]} intensity={0.35} color="#B76E50" />
          <Environment preset="studio" environmentIntensity={0.7} />
          <DriverGroup stateRef={stateRef} />
          {!reduced && (
            <EffectComposer enableNormalPass={false}>
              <Bloom intensity={0.18} luminanceThreshold={0.82} luminanceSmoothing={0.4} mipmapBlur />
            </EffectComposer>
          )}
          <AdaptiveDpr pixelated={false} />
        </Suspense>
      </Canvas>
      </FlowerErrorBoundary>
    </div>
  );
}

import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

function DriverGroup({ stateRef }: { stateRef: React.MutableRefObject<FlowerState> }) {
  const group = useRef<THREE.Group>(null);
  const { camera, viewport } = useThree();
  const open = useRef(1);
  const glow = useRef(0);

  useFrame(() => {
    if (!group.current) return;
    const s = stateRef.current;
    // Map x/y from -1..1 to viewport units
    const targetX = s.x * viewport.width * 0.42;
    const targetY = s.y * viewport.height * 0.42;

    // Smooth lerp for buttery motion
    group.current.position.x = THREE.MathUtils.lerp(group.current.position.x, targetX, 0.08);
    group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, targetY, 0.08);
    group.current.scale.setScalar(
      THREE.MathUtils.lerp(group.current.scale.x || 1, s.scale, 0.08),
    );
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, s.rotX, 0.08);
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, s.rotY, 0.08);

    open.current = THREE.MathUtils.lerp(open.current, s.openAmount, 0.06);
    glow.current = THREE.MathUtils.lerp(glow.current, s.glow, 0.08);

    camera.position.z = THREE.MathUtils.lerp(camera.position.z, s.cameraZ, 0.06);
  });

  return (
    <group ref={group}>
      <Flower openAmount={1} glow={0} scale={1} />
      <DynamicProps openRef={open} glowRef={glow} />
    </group>
  );
}

// Updates the inner flower material/open without re-creating it.
function DynamicProps({
  openRef,
  glowRef,
}: {
  openRef: React.MutableRefObject<number>;
  glowRef: React.MutableRefObject<number>;
}) {
  // No-op visual; we keep the simple Flower fully open and instead
  // vary glow + scale via parent. (Open animation skipped for perf.)
  useFrame(() => {
    // reserved for future per-frame property updates
    void openRef.current;
    void glowRef.current;
  });
  return null;
}