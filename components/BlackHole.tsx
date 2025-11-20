import React from 'react';
import { SimulationParams } from '../types';
import * as THREE from 'three';

interface BlackHoleProps {
  params: SimulationParams;
}

const BlackHole: React.FC<BlackHoleProps> = ({ params }) => {
  const rs = params.mass; // Radius of Event Horizon
  const photonSphereRadius = rs * 1.5;
  const shadowRadius = rs * 2.6; // Approximate shadow size due to lensing

  return (
    <group>
      {/* Event Horizon / Shadow - The deepest black */}
      <mesh>
        <sphereGeometry args={[rs, 64, 64]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Inner shadow blocker (prevents stars from showing behind the immediate lensing area) */}
      <mesh>
        <circleGeometry args={[shadowRadius * 0.95, 64]} />
        <meshBasicMaterial color="#000000" side={THREE.DoubleSide} />
      </mesh>

      {/* Visual Shadow Border (The "Photon Ring" - very subtle now) */}
      <mesh>
         {/* Very thin ring */}
         <ringGeometry args={[shadowRadius * 0.99, shadowRadius * 1.01, 128]} />
         <meshBasicMaterial 
            color="#ff8800" 
            side={THREE.DoubleSide} 
            transparent 
            opacity={0.15} 
            blending={THREE.AdditiveBlending}
         />
      </mesh>

      {/* Photon Sphere Wireframe (Educational) */}
      {params.showPhotonSphere && (
        <mesh>
          <sphereGeometry args={[photonSphereRadius, 32, 32]} />
          <meshBasicMaterial color="#00ff00" wireframe transparent opacity={0.1} />
        </mesh>
      )}
    </group>
  );
};

export default BlackHole;