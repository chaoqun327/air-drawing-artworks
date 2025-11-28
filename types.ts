export enum ShapeType {
  HEART = 'HEART',
  FLOWER = 'FLOWER',
  SATURN = 'SATURN',
  BUDDHA = 'BUDDHA',
  FIREWORKS = 'FIREWORKS'
}

export interface ParticleState {
  targetPosition: [number, number, number];
  currentPosition: [number, number, number];
  velocity: [number, number, number];
}

export interface VisionState {
  isHandDetected: boolean;
  gestureFactor: number; // 0.0 (closed/contracted) to 1.0 (open/expanded)
}