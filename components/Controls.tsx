import React, { useState } from 'react';
import { SimulationParams } from '../types';
import { GoogleGenAI } from '@google/genai';

interface ControlsProps {
  params: SimulationParams;
  setParams: React.Dispatch<React.SetStateAction<SimulationParams>>;
}

const Controls: React.FC<ControlsProps> = ({ params, setParams }) => {
  const [explanation, setExplanation] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (key: keyof SimulationParams, value: number | boolean) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const handleExplain = async () => {
    setIsLoading(true);
    setExplanation("");

    try {
      const apiKey = process.env.API_KEY;
      if (!apiKey) {
        setExplanation("Error: API_KEY environment variable not set.");
        setIsLoading(false);
        return;
      }

      const ai = new GoogleGenAI({ apiKey });
      const model = 'gemini-2.5-flash';
      
      const prompt = `
        You are an astrophysicist. Explain the current visual state of this Black Hole simulation.
        Parameters:
        - Mass: ${params.mass} Solar Masses
        - Accretion Disk Speed: ${(params.rotationSpeed * 100).toFixed(0)}% Speed of Light
        - Inclination: ${params.inclination} degrees
        - Doppler Effect: ${params.dopplerEnabled ? "Enabled" : "Disabled"}
        
        Explain specifically why one side of the disk is brighter (relativistic beaming) and the color shift (Doppler), and how the black hole shadow size relates to the event horizon. Keep it under 100 words.
      `;

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
      });
      
      setExplanation(response.text || "No explanation generated.");

    } catch (error) {
      console.error(error);
      setExplanation("Failed to generate explanation. Check API Key.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="absolute top-4 right-4 w-80 bg-black/80 text-white p-6 rounded-lg backdrop-blur-md border border-gray-800 shadow-2xl z-10 max-h-[90vh] overflow-y-auto">
      <h1 className="text-2xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
        Schwarzschild Vis
      </h1>

      <div className="space-y-6">
        {/* Mass Control */}
        <div className="space-y-2">
          <div className="flex justify-between">
            <label className="text-xs font-mono text-gray-400">MASS (Rs)</label>
            <span className="text-xs font-mono text-blue-400">{params.mass.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="3.0"
            step="0.1"
            value={params.mass}
            onChange={(e) => handleChange('mass', parseFloat(e.target.value))}
            className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>

        {/* Rotation Speed */}
        <div className="space-y-2">
          <div className="flex justify-between">
            <label className="text-xs font-mono text-gray-400">DISK SPEED (%c)</label>
            <span className="text-xs font-mono text-orange-400">{(params.rotationSpeed * 100).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min="0.0"
            max="0.9"
            step="0.01"
            value={params.rotationSpeed}
            onChange={(e) => handleChange('rotationSpeed', parseFloat(e.target.value))}
            className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
          />
        </div>

        {/* Inclination */}
        <div className="space-y-2">
          <div className="flex justify-between">
            <label className="text-xs font-mono text-gray-400">INCLINATION</label>
            <span className="text-xs font-mono text-green-400">{params.inclination}°</span>
          </div>
          <input
            type="range"
            min="0"
            max="90"
            step="1"
            value={params.inclination}
            onChange={(e) => handleChange('inclination', parseFloat(e.target.value))}
            className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
          />
        </div>

        {/* Lensing Intensity */}
        <div className="space-y-2">
          <div className="flex justify-between">
            <label className="text-xs font-mono text-gray-400">LENSING STRENGTH</label>
            <span className="text-xs font-mono text-purple-400">{params.lensingIntensity.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="2.0"
            step="0.1"
            value={params.lensingIntensity}
            onChange={(e) => handleChange('lensingIntensity', parseFloat(e.target.value))}
            className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
        </div>

        {/* Toggles */}
        <div className="flex flex-col gap-3 pt-2">
          <label className="flex items-center justify-between cursor-pointer group">
            <span className="text-sm text-gray-300 group-hover:text-white transition-colors">Doppler Effect</span>
            <div className={`w-10 h-5 rounded-full relative transition-colors ${params.dopplerEnabled ? 'bg-blue-600' : 'bg-gray-600'}`}>
               <input 
                 type="checkbox" 
                 checked={params.dopplerEnabled}
                 onChange={(e) => handleChange('dopplerEnabled', e.target.checked)}
                 className="opacity-0 w-full h-full absolute z-10 cursor-pointer" 
               />
               <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all ${params.dopplerEnabled ? 'left-5.5' : 'left-0.5'}`}></div>
            </div>
          </label>

          <label className="flex items-center justify-between cursor-pointer group">
            <span className="text-sm text-gray-300 group-hover:text-white transition-colors">Show Photon Sphere</span>
             <div className={`w-10 h-5 rounded-full relative transition-colors ${params.showPhotonSphere ? 'bg-green-600' : 'bg-gray-600'}`}>
               <input 
                 type="checkbox" 
                 checked={params.showPhotonSphere}
                 onChange={(e) => handleChange('showPhotonSphere', e.target.checked)}
                 className="opacity-0 w-full h-full absolute z-10 cursor-pointer" 
               />
               <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all ${params.showPhotonSphere ? 'left-5.5' : 'left-0.5'}`}></div>
            </div>
          </label>
        </div>
        
        {/* Gemini Integration */}
        <div className="pt-4 border-t border-gray-800">
            <button 
                onClick={handleExplain}
                disabled={isLoading}
                className="w-full py-2 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-md text-sm font-semibold text-white shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
                {isLoading ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                )}
                Analyze Physics (Gemini)
            </button>
            
            {explanation && (
                <div className="mt-3 p-3 bg-gray-800/50 rounded border border-gray-700 text-xs leading-relaxed text-gray-200 animate-in fade-in slide-in-from-top-2">
                    <p className="font-mono text-blue-300 mb-1">Analysis:</p>
                    {explanation}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default Controls;
