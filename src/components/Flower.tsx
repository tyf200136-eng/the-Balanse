import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

/**
 * <Flower /> — procedural rose-gold translucent flower.
 * To swap in a real GLB later:
 *   import { useGLTF } from "@react-three/drei";
 *   const { scene } = useGLTF("/flower.glb");
 *   return <primitive object={scene} {...props} />;
 */
export type FlowerProps = {
  rotation?: [number, number, number];
  position?: [number, number, number];
  scale?: number;
  openAmount?: number; // 0..1
  petalCount?: number;
  glow?: number; // 0..1 — slight emissive pulse
};

function makePetalGeometry() {
  // Teardrop-ish petal via lathe-like shape
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.35, 0.15, 0.5, 0.7, 0, 1.1);
  shape.bezierCurveTo(-0.5, 0.7, -0.35, 0.15, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.04,
    bevelThickness: 0.04,
    curveSegments: 18,
  });
  geo.translate(0, 0, -0.01);
  geo.computeVertexNormals();
  return geo;
}

export default function Flower({
  rotation = [0, 0, 0],
  position = [0, 0, 0],
  scale = 1,
  openAmount = 1,
  petalCount = 8,
  glow = 0,
}: FlowerProps) {
  const group = useRef<THREE.Group>(null);
  const petalGeo = useMemo(() => makePetalGeometry(), []);

  const layers = useMemo(
    () => [
      { count: petalCount, radius: 0.05, tilt: 0.05, sizeMul: 1.0, yOff: 0.0 },
      { count: petalCount, radius: 0.04, tilt: 0.35, sizeMul: 0.85, yOff: 0.05 },
      { count: petalCount, radius: 0.03, tilt: 0.7, sizeMul: 0.65, yOff: 0.1 },
      { count: 5, radius: 0.0, tilt: 1.1, sizeMul: 0.45, yOff: 0.14 },
    ],
    [petalCount],
  );

  useFrame((_, dt) => {
    if (!group.current) return;
    group.current.rotation.z += dt * 0.06; // subtle continual rotation
    // breathing
    const t = performance.now() * 0.001;
    const breath = 1 + Math.sin(t * 0.9) * 0.012;
    group.current.scale.setScalar(scale * breath);
  });

  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#F3D9C9"),
        roughness: 0.15,
        metalness: 0.08,
        transmission: 0.9,
        thickness: 0.7,
        ior: 1.4,
        iridescence: 0.55,
        iridescenceIOR: 1.3,
        clearcoat: 0.85,
        clearcoatRoughness: 0.18,
        sheen: 0.7,
        sheenColor: new THREE.Color("#E8B89B"),
        sheenRoughness: 0.35,
        attenuationColor: new THREE.Color("#E8B89B"),
        attenuationDistance: 1.5,
        emissive: new THREE.Color("#B76E50"),
        emissiveIntensity: 0.05,
        side: THREE.DoubleSide,
        transparent: true,
      }),
    [],
  );

  // Update emissive subtly with glow prop
  material.emissiveIntensity = 0.05 + glow * 0.2;

  return (
    <group ref={group} rotation={rotation} position={position}>
      {layers.map((layer, li) => (
        <group key={li} position={[0, 0, layer.yOff]}>
          {Array.from({ length: layer.count }).map((_, i) => {
            const angle = (i / layer.count) * Math.PI * 2 + (li % 2 ? Math.PI / layer.count : 0);
            const tiltOpen = THREE.MathUtils.lerp(Math.PI / 2.1, layer.tilt, openAmount);
            return (
              <group key={i} rotation={[0, 0, angle]}>
                <group position={[0, layer.radius, 0]} rotation={[tiltOpen, 0, 0]}>
                  <mesh
                    geometry={petalGeo}
                    material={material}
                    scale={[0.55 * layer.sizeMul, 0.8 * layer.sizeMul, 0.55 * layer.sizeMul]}
                    castShadow
                    receiveShadow
                  />
                </group>
              </group>
            );
          })}
        </group>
      ))}
      {/* Center bud */}
      <mesh position={[0, 0, 0.18]}>
        <sphereGeometry args={[0.12, 32, 32]} />
        <meshPhysicalMaterial
          color="#B76E50"
          roughness={0.3}
          metalness={0.6}
          clearcoat={1}
          emissive="#B76E50"
          emissiveIntensity={0.05 + glow * 0.2}
        />
      </mesh>
    </group>
  );
}