import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Heart, Flower2, Orbit, Zap, Smile, Camera, Maximize2, Minimize2 } from 'lucide-react';
import Scene from './components/Scene';
import VisionController from './components/VisionController';
import { ShapeType } from './types';

const App: React.FC = () => {
  const [currentShape, setCurrentShape] = useState<ShapeType>(ShapeType.HEART);
  const [particleColor, setParticleColor] = useState<string>('#ff0066');
  const [gestureFactor, setGestureFactor] = useState<number>(0.5);
  const [handX, setHandX] = useState<number>(0.5);
  const [isHandDetected, setIsHandDetected] = useState<boolean>(false);
  const [showUI, setShowUI] = useState<boolean>(true);

  const handleGestureUpdate = (factor: number, x: number, detected: boolean) => {
    setGestureFactor(prev => prev + (factor - prev) * 0.1);
    setHandX(x);
    setIsHandDetected(detected);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((e) => console.error(e));
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch((e) => console.error(e));
      }
    }
  };

  const navItems = [
    { id: ShapeType.HEART, icon: Heart, label: 'Love' },
    { id: ShapeType.FLOWER, icon: Flower2, label: 'Nature' },
    { id: ShapeType.SATURN, icon: Orbit, label: 'Cosmos' },
    { id: ShapeType.BUDDHA, icon: Smile, label: 'Zen' },
    { id: ShapeType.FIREWORKS, icon: Zap, label: 'Energy' },
  ];

  return (
    <div className="w-full h-screen bg-black relative overflow-hidden font-sans selection:bg-pink-500/30">
      
      {/* 3D Canvas Layer */}
      <div className="absolute inset-0 z-0">
        {/* Cap DPR at 1.5 for performance on Retina/High-DPI screens */}
        <Canvas camera={{ position: [0, 0, 8], fov: 60 }} dpr={[1, 1.5]}>
          <color attach="background" args={['#050505']} />
          <fog attach="fog" args={['#050505', 5, 15]} />
          
          <ambientLight intensity={0.5} />
          
          <Suspense fallback={null}>
            <Scene 
              shape={currentShape} 
              color={particleColor} 
              gestureFactor={gestureFactor}
              handX={handX}
              isHandDetected={isHandDetected}
            />
          </Suspense>
          
          <OrbitControls 
            enableZoom={false} 
            enablePan={false} 
            autoRotate={!isHandDetected} 
            autoRotateSpeed={0.5} 
          />
        </Canvas>
      </div>

      {/* Vision Controller (Hidden Logic + Feedback Preview) */}
      <VisionController onGestureUpdate={handleGestureUpdate} />

      {/* Main UI Overlay */}
      <div className={`absolute inset-0 z-10 pointer-events-none transition-opacity duration-500 ${showUI ? 'opacity-100' : 'opacity-0'}`}>
        
        {/* Header */}
        <div className="absolute top-0 w-full p-6 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent">
          <div>
            <h1 className="text-3xl font-light text-white tracking-wider flex items-center gap-2">
              <span className="font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-violet-500">ZEN</span>
              PARTICLES
            </h1>
            <p className="text-white/50 text-sm mt-1 flex items-center gap-2">
              <Camera size={14} />
              {isHandDetected 
                ? <span className="text-green-400 font-medium">Hand Detected - Move Left/Right to Rotate</span> 
                : <span>Waiting for hand gesture...</span>
              }
            </p>
          </div>
          
          <div className="flex gap-4 pointer-events-auto">
            <button 
              onClick={() => setShowUI(!showUI)}
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all backdrop-blur-sm text-sm border border-white/5"
            >
              Hide UI
            </button>
             <button 
              onClick={toggleFullscreen}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all backdrop-blur-sm border border-white/5"
              aria-label="Toggle Fullscreen"
            >
              <Maximize2 size={20} />
            </button>
          </div>
        </div>

        {/* Bottom Controls */}
        <div className="absolute bottom-0 w-full p-6 flex flex-col md:flex-row items-center justify-between gap-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
          
          {/* Shape Selectors */}
          <div className="flex gap-2 pointer-events-auto overflow-x-auto max-w-full pb-2 md:pb-0 px-2 scrollbar-hide">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentShape === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentShape(item.id)}
                  className={`
                    group flex flex-col items-center justify-center gap-1 w-20 h-20 rounded-xl border transition-all duration-300 flex-shrink-0
                    ${isActive 
                      ? 'bg-white/10 border-pink-500 text-pink-400 shadow-[0_0_15px_rgba(236,72,153,0.3)]' 
                      : 'bg-black/40 border-white/10 text-white/60 hover:bg-white/5 hover:border-white/30 hover:text-white'
                    }
                    backdrop-blur-md
                  `}
                >
                  <Icon size={24} className={`transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                  <span className="text-xs font-medium tracking-wide">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Color Picker & Status */}
          <div className="flex items-center gap-6 pointer-events-auto bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/10">
            <div className="flex flex-col gap-1 relative">
              <label className="text-xs text-white/60 uppercase tracking-widest font-bold">Color</label>
              <div className="flex gap-2 relative z-10">
                 {['#ff0066', '#00ffcc', '#ffaa00', '#aa00ff', '#ffffff'].map(c => (
                   <button 
                    key={c}
                    onClick={() => setParticleColor(c)}
                    className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-125 ${particleColor === c ? 'border-white scale-110' : 'border-transparent'}`}
                    style={{ backgroundColor: c }}
                   />
                 ))}
              </div>
              <input 
                type="color" 
                value={particleColor} 
                onChange={(e) => setParticleColor(e.target.value)}
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-20"
                title="Custom Color"
              />
            </div>

            <div className="h-10 w-px bg-white/10 mx-2"></div>
            
            <div className="flex flex-col gap-1 w-32">
              <div className="flex justify-between text-xs text-white/60 uppercase tracking-widest font-bold">
                <span>Spread</span>
                <span>{Math.round(gestureFactor * 100)}%</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-pink-500 to-violet-500 transition-all duration-300 ease-out"
                  style={{ width: `${gestureFactor * 100}%` }}
                />
              </div>
            </div>
          </div>

        </div>
      </div>
      
      {/* Show UI toggle when hidden */}
      {!showUI && (
        <button 
          onClick={() => setShowUI(true)}
          className="absolute bottom-6 right-6 z-20 p-4 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all backdrop-blur-md border border-white/10"
        >
          <Maximize2 size={24} />
        </button>
      )}

    </div>
  );
};

export default App;