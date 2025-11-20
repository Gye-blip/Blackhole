import React, { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';

import { SimulationParams } from '../types';
import BlackHole from './BlackHole';
import AccretionDisk from './AccretionDisk';
import Starfield from './Starfield';

interface SceneProps {
  params: SimulationParams;
}

// Helper to control camera based on inclination prop
const CameraController: React.FC<{ inclination: number }> = ({ inclination }) => {
  const { camera } = useThree();
  const angleRad = THREE.MathUtils.degToRad(inclination);
  const distance = 18;

  useFrame(() => {
    // Smoothly interpolate camera position
    const targetY = Math.cos(angleRad) * distance;
    const targetZ = Math.sin(angleRad) * distance;
    
    camera.position.lerp(new THREE.Vector3(0, targetY, targetZ), 0.05);
    camera.lookAt(0, 0, 0);
  });

  return null;
};

const Scene: React.FC<SceneProps> = ({ params }) => {
  return (
    <Canvas 
      gl={{ 
        antialias: false, 
        // ACESFilmic is good for HDR, but we need to be careful with exposure
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 0.9 // Slightly lower exposure for deeper blacks
      }}
      dpr={[1, 2]}
    >
      <PerspectiveCamera makeDefault fov={45} position={[0, 5, 15]} />
      <CameraController inclination={params.inclination} />
      
      <OrbitControls enableZoom={true} enablePan={false} />

      <color attach="background" args={['#000000']} />
      
      {/* Zero ambient light - light comes only from the disk and stars */}
      <ambientLight intensity={0.0} />
      
      <group>
        <BlackHole params={params} />
        <AccretionDisk params={params} />
        <Starfield params={params} />
      </group>

      <EffectComposer disableNormalPass>
        <Bloom 
          luminanceThreshold={params.bloomThreshold} 
          mipmapBlur 
          intensity={params.bloomStrength} 
          radius={0.6} // Tighter bloom
        />
        <Noise opacity={0.02} />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </Canvas>
  );
};

export default Scene;