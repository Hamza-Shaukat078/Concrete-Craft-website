"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame, RootState } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

function GypsumDonut({ position, scale, speed, color = "#EDE8E2" }: {
  position: [number, number, number];
  scale: number;
  speed: number;
  color?: string;
}) {
  const group = useRef<THREE.Group>(null);

  useFrame((state: RootState) => {
    if (!group.current) return;
    group.current.rotation.x = Math.sin(state.clock.elapsedTime * speed * 0.3) * 0.35;
    group.current.rotation.y += speed * 0.004;
    group.current.rotation.z = Math.cos(state.clock.elapsedTime * speed * 0.2) * 0.12;
  });

  return (
    <Float speed={speed} rotationIntensity={0.15} floatIntensity={0.7}>
      <group ref={group} position={position} scale={scale}>
        {/* Thick donut ring */}
        <mesh>
          <torusGeometry args={[1.0, 0.50, 64, 128]} />
          <meshPhysicalMaterial
            color={color}
            roughness={0.88}
            metalness={0.0}
            clearcoat={0.04}
            clearcoatRoughness={0.95}
          />
        </mesh>
        {/* Neck: base buried inside tube top for seamless blend */}
        <mesh position={[0, 1.58, 0]}>
          <cylinderGeometry args={[0.17, 0.28, 0.42, 48]} />
          <meshPhysicalMaterial
            color={color}
            roughness={0.88}
            metalness={0.0}
            clearcoat={0.04}
            clearcoatRoughness={0.95}
          />
        </mesh>
      </group>
    </Float>
  );
}

function SmallSphere({ position, color }: { position: [number, number, number]; color: string }) {
  const mesh = useRef<THREE.Mesh>(null);
  useFrame((state: RootState) => {
    if (!mesh.current) return;
    mesh.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.9 + position[0]) * 0.28;
  });
  return (
    <mesh ref={mesh} position={position}>
      <sphereGeometry args={[0.16, 16, 16]} />
      <meshPhysicalMaterial color={color} roughness={0.3} metalness={0.05} clearcoat={0.5} clearcoatRoughness={0.2} />
    </mesh>
  );
}

function TallRibbedVase({ position }: { position: [number, number, number] }) {
  const mesh = useRef<THREE.Mesh>(null);
  const points = useMemo(() => [
    new THREE.Vector2(0.00, -1.10),
    new THREE.Vector2(0.30, -1.08),
    new THREE.Vector2(0.32, -0.70),
    new THREE.Vector2(0.33,  0.50),
    new THREE.Vector2(0.31,  0.78),
    new THREE.Vector2(0.24,  0.92),
    new THREE.Vector2(0.21,  1.10),
  ], []);
  useFrame((state: RootState) => {
    if (!mesh.current) return;
    mesh.current.rotation.y += 0.003;
    mesh.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.45) * 0.14;
  });
  return (
    <mesh ref={mesh} position={position} scale={0.7}>
      <latheGeometry args={[points, 16]} />
      <meshPhysicalMaterial color="#ECEAE4" roughness={0.85} metalness={0} flatShading={true} />
    </mesh>
  );
}

function OvalRidgedVase({ position, scale = 0.85 }: {
  position: [number, number, number];
  scale?: number;
}) {
  const group = useRef<THREE.Group>(null);

  // Neck + oval in ONE unified shape so they share the same extrusion depth & bevel
  const frameGeo = useMemo(() => {
    const rx = 0.72, ry = 1.12;
    const neckW = 0.16;          // half-width of neck
    const neckTopCy = 1.30;      // y-center of neck semicircle top
    const joinAngle = Math.acos(neckW / rx); // angle where outer oval x = neckW (~77°)
    const joinY = ry * Math.sin(joinAngle);  // ~1.09 — where oval sides meet neck sides

    const shape = new THREE.Shape();
    shape.moveTo(rx, 0);

    // Right side of oval up to where the neck begins
    for (let i = 1; i <= 40; i++) {
      const a = (i / 40) * joinAngle;
      shape.lineTo(Math.cos(a) * rx, Math.sin(a) * ry);
    }
    // Right wall of neck going straight up
    shape.lineTo(neckW, neckTopCy);
    // Rounded top of neck (semicircle: right → top → left)
    for (let i = 1; i <= 24; i++) {
      const a = (i / 24) * Math.PI;
      shape.lineTo(neckW * Math.cos(a), neckTopCy + neckW * Math.sin(a));
    }
    // Left wall of neck going straight down
    shape.lineTo(-neckW, joinY);
    // Left side + bottom of oval back to start
    for (let i = 0; i <= 80; i++) {
      const a = (Math.PI - joinAngle) + (i / 80) * (Math.PI + joinAngle);
      shape.lineTo(Math.cos(a) * rx, Math.sin(a) * ry);
    }

    // Inner oval hole
    const hole = new THREE.Path();
    for (let i = 0; i <= 80; i++) {
      const a = (i / 80) * Math.PI * 2;
      i === 0
        ? hole.moveTo(Math.cos(a) * 0.20, Math.sin(a) * 0.38)
        : hole.lineTo(Math.cos(a) * 0.20, Math.sin(a) * 0.38);
    }
    shape.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 5,
    });
    geo.center(); // shifts y by ≈ -0.17 (neck extends higher than oval bottom)
    return geo;
  }, []);

  // Ridges: y shifted by -0.17 to stay aligned with the oval face after geo.center()
  const ridgeGeos = useMemo(() => {
    const yOff = -0.17;
    return Array.from({ length: 9 }, (_, i) => {
      const t = i / 8;
      const rxi = 0.25 + t * (0.64 - 0.25);
      const ryi = 0.43 + t * (1.04 - 0.43);
      const pts = Array.from({ length: 128 }, (_, j) => {
        const a = (j / 128) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * rxi, Math.sin(a) * ryi + yOff, 0.155);
      });
      return new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(pts, true), 128, 0.020, 8, true
      );
    });
  }, []);

  useFrame((state: RootState) => {
    if (!group.current) return;
    group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.18;
    group.current.rotation.y += 0.004;
    group.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5) * 0.15;
  });

  return (
    <group ref={group} position={position} scale={scale}>
      <mesh geometry={frameGeo}>
        <meshPhysicalMaterial color="#EDE8E2" roughness={0.88} metalness={0} />
      </mesh>
      {ridgeGeos.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshPhysicalMaterial color="#EDE8E2" roughness={0.88} metalness={0} />
        </mesh>
      ))}
    </group>
  );
}

function GoldRing({ position }: { position: [number, number, number] }) {
  const mesh = useRef<THREE.Mesh>(null);
  useFrame((state: RootState) => {
    if (!mesh.current) return;
    mesh.current.rotation.x = state.clock.elapsedTime * 0.35;
    mesh.current.rotation.z = state.clock.elapsedTime * 0.22;
    mesh.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.65) * 0.22;
  });
  return (
    <mesh ref={mesh} position={position}>
      <torusGeometry args={[0.4, 0.07, 24, 64]} />
      <meshPhysicalMaterial color="#C9A84C" roughness={0.15} metalness={0.95} reflectivity={1} />
    </mesh>
  );
}

function ParticleDust() {
  const count = 140;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    return pos;
  }, []);

  const points = useRef<THREE.Points>(null);
  useFrame((state: RootState) => {
    if (!points.current) return;
    points.current.rotation.y = state.clock.elapsedTime * 0.01;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#C9796A" transparent opacity={0.55} sizeAttenuation />
    </points>
  );
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 50 }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
        failIfMajorPerformanceCaveat: false,
      }}
      dpr={[1, 1.2]}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault(); // allow browser to restore the context
        });
      }}
    >
      {/* Lighting for matte gypsum plaster look */}
      <ambientLight intensity={0.65} color="#FBF8F4" />
      <directionalLight position={[6, 8, 5]} intensity={2.8} color="#FFFFFF" />
      <directionalLight position={[-4, -2, 2]} intensity={0.5} color="#F0EBE5" />
      <pointLight position={[0, 5, 4]} intensity={1.2} color="#FFFFFF" />
      <pointLight position={[-3, 0, 4]} intensity={0.7} color="#EDE8E2" />
      <pointLight position={[4, -2, 3]} intensity={0.5} color="#C9A84C" />

      {/* Large warm-white vase donut */}
      <GypsumDonut position={[2.5, 0.2, 0]} scale={1.1} speed={0.8} color="#EDE8E2" />

      {/* Smaller secondary donut */}
      <GypsumDonut position={[-2.6, -0.8, -2]} scale={0.72} speed={1.1} color="#F0EDE8" />

      {/* Tall ribbed arch vase — left */}
      <TallRibbedVase position={[-2.4, 0.3, -1]} />

      {/* Oval ridged vase — lower center */}
      <OvalRidgedVase position={[0.5, -0.9, -0.5]} scale={0.82} />

      {/* Smaller oval ridged vase — lower left */}
      <OvalRidgedVase position={[-1.1, -2.0, -0.8]} scale={0.52} />

      {/* Bright terracotta sphere — like in the screenshot */}
      <SmallSphere position={[1.0, 2.3, 0.6]} color="#C9796A" />
      <SmallSphere position={[-0.4, -2.3, 0.3]} color="#EDD8D4" />
      <SmallSphere position={[3.6, -1.3, -0.8]} color="#C9A84C" />
      <SmallSphere position={[-3.0, 1.9, -0.4]} color="#E8BEB8" />

      {/* Gold ring — bottom right like in the screenshot */}
      <GoldRing position={[1.4, -2.4, 1]} />

      {/* Dust */}
      <ParticleDust />
    </Canvas>
  );
}
