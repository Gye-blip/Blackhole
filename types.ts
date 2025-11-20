export interface SimulationParams {
  mass: number;         // Solar masses (affects radius)
  rotationSpeed: number; // Percentage of c at inner edge
  lensingIntensity: number; // 0-1
  dopplerEnabled: boolean;
  inclination: number;   // Degrees 0-90
  showPhotonSphere: boolean;
  bloomThreshold: number;
  bloomStrength: number;
}

export const DEFAULT_PARAMS: SimulationParams = {
  mass: 1.0,
  rotationSpeed: 0.5,
  lensingIntensity: 1.0,
  dopplerEnabled: true,
  inclination: 80, // Slightly more edge-on for dramatic effect
  showPhotonSphere: false,
  bloomThreshold: 1.0, // Only very bright things bloom
  bloomStrength: 0.6,  // Subtle glow, not overpowering
};