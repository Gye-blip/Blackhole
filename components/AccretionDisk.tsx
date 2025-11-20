import React, { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AC_DISK_VERTEX, AC_DISK_FRAGMENT } from '../constants';
import { SimulationParams } from '../types';

interface AccretionDiskProps {
  params: SimulationParams;
}

const AccretionDisk: React.FC<AccretionDiskProps> = ({ params }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uInnerRadius: { value: 3.0 * params.mass },
      uOuterRadius: { value: 12.0 * params.mass },
      uRotationSpeed: { value: params.rotationSpeed },
      uDoppler: { value: params.dopplerEnabled },
      uCameraPos: { value: new THREE.Vector3() },
      uMass: { value: params.mass },
    }),
    [params.mass] // Re-create if mass changes to reset base values
  );

  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = state.clock.getElapsedTime();
      material.uniforms.uRotationSpeed.value = params.rotationSpeed;
      material.uniforms.uDoppler.value = params.dopplerEnabled;
      material.uniforms.uCameraPos.value.copy(camera.position);
      
      // Scale radii based on mass dynamically
      material.uniforms.uInnerRadius.value = 3.0 * params.mass;
      material.uniforms.uOuterRadius.value = 12.0 * params.mass;
    }
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]}>
      {/* A plane geometry is enough if we discard pixels in shader, 
          but a RingGeometry saves fill rate. 
          Inner radius 0 to allow shader to handle the gap precisely */}
      <planeGeometry args={[30 * params.mass, 30 * params.mass, 128, 128]} />
      <shaderMaterial
        vertexShader={AC_DISK_VERTEX}
        fragmentShader={AC_DISK_FRAGMENT}
        uniforms={uniforms}
        transparent={true}
        side={THREE.DoubleSide}
        depthWrite={false} // Important for glow/transparency
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
};

export default AccretionDisk;
