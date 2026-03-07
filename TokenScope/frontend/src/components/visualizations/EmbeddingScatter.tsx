"use client";

import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html, Line } from "@react-three/drei";
import type { EmbedPoint } from "@/lib/types";
import * as THREE from "three";

const CLUSTER_COLORS = ["#3B82F6", "#8B5CF6", "#F97316", "#22C55E", "#EF4444", "#EAB308", "#EC4899"];

function Point({
  point,
  color,
  isSelected,
  onSelect,
}: {
  point: EmbedPoint;
  color: string;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(() => {
    if (meshRef.current) {
      const scale = isSelected ? 1.5 : hovered ? 1.3 : 1;
      meshRef.current.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.1);
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={[point.x, point.y, point.z]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <sphereGeometry args={[0.08, 16, 16]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={isSelected ? 0.5 : hovered ? 0.3 : 0.1}
      />
      {(hovered || isSelected) && (
        <Html distanceFactor={5}>
          <div className="rounded bg-card border border-border px-2 py-1 text-xs text-foreground whitespace-nowrap shadow-lg">
            {point.text}
          </div>
        </Html>
      )}
    </mesh>
  );
}

function Axes() {
  const axisLength = 2;
  return (
    <group>
      <Line points={[[0, 0, 0], [axisLength, 0, 0]]} color="#EF4444" lineWidth={1} />
      <Line points={[[0, 0, 0], [0, axisLength, 0]]} color="#22C55E" lineWidth={1} />
      <Line points={[[0, 0, 0], [0, 0, axisLength]]} color="#3B82F6" lineWidth={1} />
    </group>
  );
}

interface EmbeddingScatterProps {
  points: EmbedPoint[];
  selectedIndex: number | null;
  onSelect: (index: number | null) => void;
}

export default function EmbeddingScatter({ points, selectedIndex, onSelect }: EmbeddingScatterProps) {
  return (
    <div className="w-full h-[500px] md:h-[500px] sm:h-[300px] rounded-lg border border-border bg-card overflow-hidden">
      <Canvas camera={{ position: [3, 3, 3], fov: 50 }}>
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <Axes />
        {points.map((point, i) => (
          <Point
            key={i}
            point={point}
            color={CLUSTER_COLORS[point.cluster_label % CLUSTER_COLORS.length]}
            isSelected={selectedIndex === i}
            onSelect={() => onSelect(selectedIndex === i ? null : i)}
          />
        ))}
        <OrbitControls enableDamping dampingFactor={0.05} />
      </Canvas>
    </div>
  );
}
