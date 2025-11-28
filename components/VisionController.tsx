import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

interface VisionControllerProps {
  onGestureUpdate: (factor: number, x: number, isDetected: boolean) => void;
}

const VisionController: React.FC<VisionControllerProps> = ({ onGestureUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastVideoTime = useRef(-1);
  const lastPredictionTime = useRef(0);
  const requestRef = useRef<number>();
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);

  useEffect(() => {
    const initMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.9/wasm"
        );
        
        handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        
        setIsLoaded(true);
        startCamera();
      } catch (err) {
        console.error("MediaPipe Init Error:", err);
        setError("Failed to load AI models.");
      }
    };

    initMediaPipe();

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (handLandmarkerRef.current) handLandmarkerRef.current.close();
    };
  }, []);

  const startCamera = async () => {
    if (!videoRef.current) return;
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, frameRate: 30 } // Request lower res for performance
      });
      videoRef.current.srcObject = stream;
      videoRef.current.addEventListener("loadeddata", predictWebcam);
    } catch (err) {
      console.error(err);
      setError("Camera access denied.");
    }
  };

  const predictWebcam = () => {
    if (!videoRef.current || !handLandmarkerRef.current) return;
    
    // Throttle detection to ~15 FPS (every ~66ms) to save CPU
    const now = performance.now();
    if (now - lastPredictionTime.current < 66) {
      requestRef.current = requestAnimationFrame(predictWebcam);
      return;
    }
    lastPredictionTime.current = now;
    
    if (videoRef.current.currentTime !== lastVideoTime.current) {
      lastVideoTime.current = videoRef.current.currentTime;
      try {
        const results = handLandmarkerRef.current.detectForVideo(videoRef.current, now);
        
        if (results.landmarks && results.landmarks.length > 0) {
          const landmarks = results.landmarks[0];
          
          const thumbTip = landmarks[4];
          const pinkyTip = landmarks[20];
          const indexTip = landmarks[8];
          const wrist = landmarks[0];
          
          const spread = Math.hypot(thumbTip.x - pinkyTip.x, thumbTip.y - pinkyTip.y);
          const handSize = Math.hypot(wrist.x - indexTip.x, wrist.y - indexTip.y); 
          
          let rawFactor = spread / (handSize || 1);
          let normalizedFactor = (rawFactor - 0.2) / 0.8;
          normalizedFactor = Math.max(0, Math.min(1, normalizedFactor));

          // Screen X: 0 (left) -> 1 (right). Mirrored.
          const screenX = 1 - wrist.x;

          onGestureUpdate(normalizedFactor, screenX, true);
        } else {
          onGestureUpdate(0.5, 0.5, false);
        }
      } catch (e) {
        console.warn("Detection error", e);
      }
    }
    
    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  return (
    <div className="absolute top-4 left-4 z-50 pointer-events-none">
       <video 
         ref={videoRef} 
         autoPlay 
         playsInline 
         muted 
         className={`w-32 h-24 object-cover rounded-lg border-2 border-white/20 opacity-80 ${isLoaded && !error ? 'block' : 'hidden'}`}
         style={{ transform: 'scaleX(-1)' }}
       />
       {!isLoaded && !error && <div className="text-white text-xs animate-pulse font-mono">Loading AI...</div>}
       {error && <div className="text-red-400 text-xs font-mono bg-black/50 p-1 rounded">{error}</div>}
    </div>
  );
};

export default VisionController;