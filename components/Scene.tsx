import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ShapeType } from '../types';
import { generateShapePositions, PARTICLE_COUNT } from '../utils/geometry';

interface SceneProps {
  shape: ShapeType;
  color: string;
  gestureFactor: number;
  handX: number;
  isHandDetected: boolean;
}

const Scene: React.FC<SceneProps> = ({ shape, color, gestureFactor, handX, isHandDetected }) => {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Calculate target positions based on selected shape
  const targetPositions = useMemo(() => generateShapePositions(shape), [shape]);
  
  // Initialize positions once to allow for morphing between shapes
  // This prevents the particles from snapping when shape changes
  const initialPositions = useMemo(() => {
    return new Float32Array(targetPositions); 
  }, []); // Empty dependency array ensures this runs only once on mount

  // Pre-calculate random noise offsets to avoid Math.random() in the render loop
  // This is a massive performance optimization for JS-based animation
  const { randomOffsets, scatterDirs } = useMemo(() => {
    const offsets = new Float32Array(PARTICLE_COUNT);
    const scatters = new Float32Array(PARTICLE_COUNT * 3);
    for(let i=0; i<PARTICLE_COUNT; i++) {
      offsets[i] = Math.random() * Math.PI * 2;
      scatters[i*3] = (Math.random() - 0.5);
      scatters[i*3+1] = (Math.random() - 0.5);
      scatters[i*3+2] = (Math.random() - 0.5);
    }
    return { randomOffsets: offsets, scatterDirs: scatters };
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;

    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const time = state.clock.getElapsedTime();

    // Smoother lerp factor, capped to avoid jitter on low FPS
    const lerpFactor = 1.0 - Math.exp(-4.0 * delta); 
    
    const targetScale = isHandDetected 
      ? 0.5 + (gestureFactor * 1.5) 
      : 1.0 + Math.sin(time * 0.5) * 0.1;

    const scatter = isHandDetected ? gestureFactor * 0.8 : 0;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const ix = i * 3;
      const iy = i * 3 + 1;
      const iz = i * 3 + 2;

      // Target from current shape definition
      const tx = targetPositions[ix];
      const ty = targetPositions[iy];
      const tz = targetPositions[iz];

      // Use pre-calculated noise instead of dynamic Math.sin calculation overhead where possible
      const noise = Math.sin(time * 2 + randomOffsets[i]) * 0.05;
      
      // Use pre-calculated scatter direction
      // Removing Math.random() from here saves ~5000 function calls per frame
      const destX = tx * targetScale + scatterDirs[ix] * scatter;
      const destY = ty * targetScale + scatterDirs[iy] * scatter;
      const destZ = tz * targetScale + scatterDirs[iz] * scatter;

      // Interpolate
      positions[ix] += (destX - positions[ix]) * lerpFactor;
      positions[iy] += (destY + noise - positions[iy]) * lerpFactor;
      positions[iz] += (destZ - positions[iz]) * lerpFactor;
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    
    // Rotation Control
    if (isHandDetected) {
      const targetRotY = (handX - 0.5) * 4.0;
      const rotLerp = 1.0 - Math.exp(-5.0 * delta);
      pointsRef.current.rotation.y += (targetRotY - pointsRef.current.rotation.y) * rotLerp;
    } else {
      pointsRef.current.rotation.y += 0.1 * delta;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={initialPositions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color={color}
        sizeAttenuation={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        opacity={0.8}
        transparent
      />
    </points>
  );
};

export default Scene;