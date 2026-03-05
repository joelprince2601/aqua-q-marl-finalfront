import React from 'react';
import { Activity } from 'lucide-react';

export const GridMap = ({ mapImage, agents }: any) => {
  return (
    <div className="relative w-full aspect-square bg-black rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative group">
      {/* Grid Lines Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none opacity-20"
        style={{
          backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}
      />

      {/* 1. Map Image from Backend */}
      {mapImage ? (
        <img
          src={`data:image/png;base64,${mapImage}`}
          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500"
          // CRITICAL: Forces crisp pixel edges
          style={{ imageRendering: 'pixelated' }}
        />
      ) : (
        <div className="flex h-full items-center justify-center text-gray-600 font-mono text-xs tracking-widest animate-pulse uppercase">
          <Activity size={12} className="mr-2" /> Initializing Satellite Uplink...
        </div>
      )}

      {/* 2. Agents Overlay */}
      {agents && agents.map((agent: any) => (
        <div
          key={agent.id}
          className="absolute z-10 transition-all duration-300 ease-linear"
          // Map 0-50 grid coordinates to 0-100% CSS positioning
          style={{
            left: `${(agent.c / 50) * 100}%`,
            top: `${(agent.r / 50) * 100}%`,
            transform: 'translate(-50%, -50%)'
          }}
        >
          {/* Pulsing UI Effect */}
          <div className="relative flex items-center justify-center">
            <div className="absolute w-8 h-8 bg-white/20 rounded-full animate-ping" />
            <div className="relative w-3 h-3 bg-cyan-400 rounded-full border-2 border-white shadow-[0_0_10px_#22d3ee]" />
            <div className="absolute -top-4 text-[9px] font-bold text-cyan-200 bg-black/50 px-1 rounded">
              UUV-{agent.id}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};