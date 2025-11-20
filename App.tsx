import React, { useState } from 'react';
import Scene from './components/Scene';
import Controls from './components/Controls';
import { DEFAULT_PARAMS, SimulationParams } from './types';

const App: React.FC = () => {
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS);

  return (
    <div className="w-full h-screen bg-black relative overflow-hidden">
      <div className="absolute inset-0 z-0">
        <Scene params={params} />
      </div>
      
      <Controls params={params} setParams={setParams} />
      
      {/* Mobile Warning Overlay (optional but good for UX) */}
      <div className="absolute bottom-4 left-4 z-0 pointer-events-none opacity-50">
        <p className="text-[10px] text-gray-500 font-mono">
          RENDERER: WebGL2 / Three.js r160+<br/>
          SHADER: Custom GLSL Ray-Bend Approx
        </p>
      </div>
    </div>
  );
};

export default App;
