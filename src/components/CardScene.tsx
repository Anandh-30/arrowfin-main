import { Canvas } from '@react-three/fiber';
import { Float, Text } from '@react-three/drei';
import { Suspense } from 'react';
import type { CreditCard } from '@/types';

function CardMesh({ card }: { card: CreditCard }) {
  return (
    <Float speed={1.1} rotationIntensity={0.16} floatIntensity={0.22}>
      <group rotation={[0.05, -0.28, -0.04]}>
        <mesh>
          <boxGeometry args={[3.8, 2.35, 0.08]} />
          <meshPhysicalMaterial color={card.accent} metalness={0.65} roughness={0.25} clearcoat={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.055]}>
          <planeGeometry args={[3.72, 2.27]} />
          <meshPhysicalMaterial color={card.accentSoft} metalness={0.15} roughness={0.46} transparent opacity={0.92} />
        </mesh>
        <Text position={[-1.46, 0.76, 0.1]} fontSize={0.12} color="#f9f4e8" anchorX="left" anchorY="middle">ARROWFIN / {card.network}</Text>
        <Text position={[-1.46, -0.82, 0.1]} fontSize={0.16} color="#ffffff" anchorX="left" anchorY="middle">{card.name}</Text>
        <Text position={[1.42, -0.82, 0.1]} fontSize={0.14} color="#f9f4e8" anchorX="right" anchorY="middle">{card.bank}</Text>
        <mesh position={[-1.08, 0.12, 0.1]}>
          <boxGeometry args={[0.5, 0.36, 0.025]} />
          <meshPhysicalMaterial color="#e7d1a0" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    </Float>
  );
}

export function CardScene({ card }: { card: CreditCard }) {
  return (
    <div className="card-scene" aria-label={`3D preview of ${card.name}`}>
      <Canvas camera={{ position: [0, 0, 5.4], fov: 32 }} dpr={[1, 1.5]}>
        <ambientLight intensity={1.2} />
        <directionalLight position={[3, 4, 4]} intensity={3} color="#ffe2a7" />
        <pointLight position={[-3, -1, 2]} intensity={2.4} color="#1ec5b5" />
        <Suspense fallback={null}><CardMesh card={card} /></Suspense>
      </Canvas>
    </div>
  );
}
