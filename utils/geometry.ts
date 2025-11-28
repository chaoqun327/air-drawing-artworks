import * as THREE from 'three';
import { ShapeType } from '../types';

export const PARTICLE_COUNT = 1800; // Reduced from 3000 for better mobile performance

const getRandomPointInSphere = (radius: number): THREE.Vector3 => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  const sinPhi = Math.sin(phi);
  return new THREE.Vector3(
    r * sinPhi * Math.cos(theta),
    r * sinPhi * Math.sin(theta),
    r * Math.cos(phi)
  );
};

export const generateShapePositions = (type: ShapeType): Float32Array => {
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const tempVec = new THREE.Vector3();

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    let x = 0, y = 0, z = 0;

    switch (type) {
      case ShapeType.HEART: {
        // Parametric Heart
        const t = Math.PI - 2 * Math.PI * Math.random();
        x = 16 * Math.pow(Math.sin(t), 3);
        y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        z = (Math.random() - 0.5) * 4; // Thickness
        
        // Scale down
        x *= 0.15;
        y *= 0.15;
        z *= 0.15;
        break;
      }

      case ShapeType.SATURN: {
        if (i < PARTICLE_COUNT * 0.4) {
          // Planet Sphere
          const p = getRandomPointInSphere(1.5);
          x = p.x; y = p.y; z = p.z;
        } else {
          // Rings
          const angle = Math.random() * Math.PI * 2;
          const minRadius = 2.0;
          const maxRadius = 4.5;
          const radius = minRadius + Math.random() * (maxRadius - minRadius);
          x = Math.cos(angle) * radius;
          z = Math.sin(angle) * radius;
          y = (Math.random() - 0.5) * 0.2; // Thin disk
          
          // Tilt rings
          const tilt = Math.PI / 6;
          const x2 = x;
          const y2 = y * Math.cos(tilt) - z * Math.sin(tilt);
          const z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
          x = x2; y = y2; z = z2;
        }
        break;
      }

      case ShapeType.FLOWER: {
        // Phyllotaxis
        const index = i;
        const phi = index * 137.5 * (Math.PI / 180);
        const r = 0.1 * Math.sqrt(index);
        
        x = r * Math.cos(phi);
        z = r * Math.sin(phi);
        y = Math.pow(r, 1.5) * 0.5 - 2; 
        
        const petalMod = Math.sin(phi * 5) * 0.5;
        y += petalMod;
        break;
      }

      case ShapeType.FIREWORKS: {
        const p = getRandomPointInSphere(3.5);
        const normalized = p.clone().normalize();
        const trail = Math.random();
        tempVec.copy(normalized).multiplyScalar(3.5 * trail);
        x = tempVec.x; y = tempVec.y; z = tempVec.z;
        break;
      }

      case ShapeType.BUDDHA: {
        if (i < PARTICLE_COUNT * 0.2) {
          const p = getRandomPointInSphere(0.6);
          x = p.x; y = p.y + 1.8; z = p.z;
        } else if (i < PARTICLE_COUNT * 0.5) {
          const p = getRandomPointInSphere(1);
          x = p.x * 1.2; y = p.y * 1.5; z = p.z * 0.8;
        } else {
          const angle = Math.random() * Math.PI * 2;
          const rad = 1.5 + Math.random() * 0.5;
          x = Math.cos(angle) * rad;
          z = Math.sin(angle) * rad;
          y = -1.2 + (Math.random() - 0.5) * 0.5;
          if (z > 0.5) z *= 0.5;
        }
        break;
      }
      
      default:
        x = (Math.random() - 0.5) * 5;
        y = (Math.random() - 0.5) * 5;
        z = (Math.random() - 0.5) * 5;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
  }

  return positions;
};