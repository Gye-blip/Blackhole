import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { STARFIELD_VERTEX, STARFIELD_FRAGMENT } from '../constants';
import { SimulationParams } from '../types';

interface StarfieldProps {
  params: SimulationParams;
}

const Starfield: React.FC<StarfieldProps> = ({ params }) => {
  const pointsRef = useRef<THREE.Points>(null);

  const count = 5000;
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      // Distribute stars on a large sphere far away
      const r = 200 + Math.random() * 300;
      const theta = 2 * Math.PI * Math.random();
      const phi = Math.acos(2 * Math.random() - 1);
      
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  const uniforms = useMemo(() => ({
    uMass: { value: params.mass },
    uLensingIntensity: { value: params.lensingIntensity },
  }), []);

  useFrame(() => {
    if (pointsRef.current) {
      const material = pointsRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uMass.value = params.mass;
      material.uniforms.uLensingIntensity.value = params.lensingIntensity;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <shaderMaterial
        vertexShader={STARFIELD_VERTEX}
        fragmentShader={STARFIELD_FRAGMENT}
        uniforms={uniforms}
        transparent={true}
        depthWrite={false}
      />
    </points>
  );
};

export default Starfield;
