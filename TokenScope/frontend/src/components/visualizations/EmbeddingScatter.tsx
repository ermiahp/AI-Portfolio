"use client";

import { useRef, useState, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html, Line } from "@react-three/drei";
import type { EmbedPoint } from "@/lib/types";
import * as THREE from "three";

const CLUSTER_COLORS = ["#3B82F6", "#8B5CF6", "#F97316", "#22C55E", "#EF4444", "#EAB308", "#EC4899"];

function Point({
  point,
  color,
  isSelected,
  showLabel,
  onSelect,
}: {
  point: EmbedPoint;
  color: string;
  isSelected: boolean;
  showLabel: boolean;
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
      {(showLabel || hovered || isSelected) && (
        <Html distanceFactor={5} style={{ pointerEvents: "none" }}>
          <div
            className={`rounded px-2 py-1 text-xs whitespace-nowrap shadow-lg ${
              isSelected
                ? "bg-primary text-primary-foreground font-bold"
                : "bg-card border border-border text-foreground"
            }`}
          >
            {point.text}
          </div>
        </Html>
      )}
    </mesh>
  );
}

function GridPlane({ size = 4, divisions = 8 }: { size?: number; divisions?: number }) {
  const lines = useMemo(() => {
    const result: [number, number, number][][] = [];
    const half = size / 2;
    const step = size / divisions;
    for (let i = 0; i <= divisions; i++) {
      const pos = -half + i * step;
      result.push([
        [pos, 0, -half],
        [pos, 0, half],
      ]);
      result.push([
        [-half, 0, pos],
        [half, 0, pos],
      ]);
    }
    return result;
  }, [size, divisions]);

  return (
    <group position={[0, -0.01, 0]}>
      {lines.map((pts, i) => (
        <Line key={i} points={pts} color="#6B728044" lineWidth={0.5} />
      ))}
    </group>
  );
}

function AxisHtmlLabel({ position, text, color }: { position: [number, number, number]; text: string; color: string }) {
  return (
    <group position={position}>
      <Html style={{ pointerEvents: "none" }}>
        <div
          className="text-[10px] font-bold whitespace-nowrap"
          style={{ color }}
        >
          {text}
        </div>
      </Html>
    </group>
  );
}

function AxisTicks({ axis, length = 2, count = 4 }: { axis: "x" | "y" | "z"; length?: number; count?: number }) {
  const ticks = useMemo(() => {
    const result: { pos: [number, number, number]; label: string }[] = [];
    for (let i = 1; i <= count; i++) {
      const val = (i / count) * length;
      const label = val.toFixed(1);
      const pos: [number, number, number] =
        axis === "x" ? [val, -0.15, 0] : axis === "y" ? [-0.18, val, 0] : [0, -0.15, val];
      result.push({ pos, label });
    }
    return result;
  }, [axis, length, count]);

  return (
    <group>
      {ticks.map((t, i) => (
        <group key={i} position={t.pos}>
          <Html style={{ pointerEvents: "none" }}>
            <span className="text-[8px] text-muted-foreground">{t.label}</span>
          </Html>
        </group>
      ))}
    </group>
  );
}

function Axes() {
  const axisLength = 2;
  return (
    <group>
      {/* Axis lines */}
      <Line points={[[0, 0, 0], [axisLength, 0, 0]]} color="#EF4444" lineWidth={1.5} />
      <Line points={[[0, 0, 0], [0, axisLength, 0]]} color="#22C55E" lineWidth={1.5} />
      <Line points={[[0, 0, 0], [0, 0, axisLength]]} color="#3B82F6" lineWidth={1.5} />

      {/* Arrowhead cones */}
      <mesh position={[axisLength + 0.05, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.03, 0.1, 8]} />
        <meshStandardMaterial color="#EF4444" />
      </mesh>
      <mesh position={[0, axisLength + 0.05, 0]}>
        <coneGeometry args={[0.03, 0.1, 8]} />
        <meshStandardMaterial color="#22C55E" />
      </mesh>
      <mesh position={[0, 0, axisLength + 0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.03, 0.1, 8]} />
        <meshStandardMaterial color="#3B82F6" />
      </mesh>

      {/* Axis labels */}
      <AxisHtmlLabel position={[axisLength + 0.25, 0, 0]} text="UMAP 1" color="#EF4444" />
      <AxisHtmlLabel position={[0, axisLength + 0.2, 0]} text="UMAP 2" color="#22C55E" />
      <AxisHtmlLabel position={[0, 0, axisLength + 0.25]} text="UMAP 3" color="#3B82F6" />

      {/* Tick marks */}
      <AxisTicks axis="x" length={axisLength} count={4} />
      <AxisTicks axis="y" length={axisLength} count={4} />
      <AxisTicks axis="z" length={axisLength} count={4} />
    </group>
  );
}

function DistanceLines({
  points,
  selectedIndex,
}: {
  points: EmbedPoint[];
  selectedIndex: number | null;
}) {
  if (selectedIndex === null) return null;
  const sel = points[selectedIndex];
  if (!sel) return null;

  return (
    <group>
      {points.map((p, i) => {
        if (i === selectedIndex) return null;
        const dist = Math.sqrt((p.x - sel.x) ** 2 + (p.y - sel.y) ** 2 + (p.z - sel.z) ** 2);
        const opacity = Math.max(0.05, 1 - dist / 3);
        return (
          <Line
            key={i}
            points={[
              [sel.x, sel.y, sel.z],
              [p.x, p.y, p.z],
            ]}
            color="#8B5CF6"
            lineWidth={1}
            opacity={opacity}
            transparent
          />
        );
      })}
    </group>
  );
}

function CameraReset({ trigger }: { trigger: number }) {
  const { camera } = useThree();
  const lastTrigger = useRef(trigger);

  useFrame(() => {
    if (trigger !== lastTrigger.current) {
      lastTrigger.current = trigger;
      camera.position.set(3, 3, 3);
      camera.lookAt(0, 0, 0);
    }
  });

  return null;
}

interface EmbeddingScatterProps {
  points: EmbedPoint[];
  selectedIndex: number | null;
  onSelect: (index: number | null) => void;
}

export default function EmbeddingScatter({ points, selectedIndex, onSelect }: EmbeddingScatterProps) {
  const [showLabels, setShowLabels] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [showDistances, setShowDistances] = useState(true);
  const [resetTrigger, setResetTrigger] = useState(0);

  const clusters = useMemo(() => {
    const map = new Map<number, { color: string; count: number }>();
    points.forEach((p) => {
      if (!map.has(p.cluster_label)) {
        map.set(p.cluster_label, {
          color: CLUSTER_COLORS[p.cluster_label % CLUSTER_COLORS.length],
          count: 0,
        });
      }
      map.get(p.cluster_label)!.count++;
    });
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [points]);

  return (
    <div className="space-y-2">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-md border border-border bg-card px-1 py-1">
          <ToggleButton active={showLabels} onClick={() => setShowLabels(!showLabels)} label="Labels" />
          <ToggleButton active={showGrid} onClick={() => setShowGrid(!showGrid)} label="Grid" />
          <ToggleButton active={showDistances} onClick={() => setShowDistances(!showDistances)} label="Distances" />
          <button
            onClick={() => setResetTrigger((t) => t + 1)}
            className="rounded px-2 py-1 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            Reset View
          </button>
        </div>

        {/* Cluster legend */}
        <div className="flex flex-wrap items-center gap-3 ml-auto text-xs">
          {clusters.map(([label, { color, count }]) => (
            <span key={label} className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-muted-foreground">
                Cluster {label} ({count})
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* 3D Canvas */}
      <div className="relative w-full h-[500px] sm:h-[350px] rounded-lg border border-border bg-card overflow-hidden">
        <Canvas camera={{ position: [3, 3, 3], fov: 50 }}>
          <ambientLight intensity={0.6} />
          <pointLight position={[10, 10, 10]} intensity={1} />
          <pointLight position={[-5, -5, -5]} intensity={0.3} />
          <Axes />
          {showGrid && <GridPlane />}
          {showDistances && <DistanceLines points={points} selectedIndex={selectedIndex} />}
          {points.map((point, i) => (
            <Point
              key={i}
              point={point}
              color={CLUSTER_COLORS[point.cluster_label % CLUSTER_COLORS.length]}
              isSelected={selectedIndex === i}
              showLabel={showLabels}
              onSelect={() => onSelect(selectedIndex === i ? null : i)}
            />
          ))}
          <OrbitControls enableDamping dampingFactor={0.05} />
          <CameraReset trigger={resetTrigger} />
        </Canvas>

        {/* Interaction hint */}
        <div className="absolute bottom-3 left-3 flex gap-3 text-[10px] text-muted-foreground/60 pointer-events-none">
          <span>Drag to rotate</span>
          <span>Scroll to zoom</span>
          <span>Click point to select</span>
        </div>
      </div>
    </div>
  );
}

function ToggleButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded px-2 py-1 text-xs transition-colors ${
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );
}
