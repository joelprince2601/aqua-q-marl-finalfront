import { Activity, Navigation } from 'lucide-react';

export const GridMap = ({ mapImage, agents }: any) => {
  return (
    <div className="relative w-full aspect-square bg-black rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 shadow-2xl group">
      {/* Grid Lines Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none opacity-20"
        style={{
          backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}
      />

      {/* Map Image from Backend */}
      {mapImage ? (
        <img
          src={`data:image/png;base64,${mapImage}`}
          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500"
          style={{ imageRendering: 'pixelated' }}
          alt="Environment Grid Map"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-gray-600 font-mono text-xs tracking-widest animate-pulse uppercase flex-col gap-3">
          <Activity size={20} className="text-cyan-500/50" />
          <span>Initializing Satellite Uplink...</span>
          <div className="w-32 h-0.5 bg-gray-800 rounded-full overflow-hidden mt-1">
            <div className="w-full h-full bg-cyan-500/30 animate-pulse origin-left" style={{ animation: 'shimmer 1.5s infinite' }}></div>
          </div>
        </div>
      )}

      {/* Agents Overlay */}
      {agents && agents.map((agent: any) => (
        <div
          key={agent.id}
          className="absolute z-20 transition-all duration-300 ease-linear"
          style={{
            left: `${(agent.c / 50) * 100}%`,
            top: `${(agent.r / 50) * 100}%`,
            transform: 'translate(-50%, -50%)'
          }}
        >
          <div className="relative flex items-center justify-center">
            <div className="absolute w-6 h-6 sm:w-8 sm:h-8 bg-white/20 rounded-full animate-ping" />
            <div className="relative w-2.5 h-2.5 sm:w-3 sm:h-3 bg-cyan-400 rounded-full border-2 border-white shadow-[0_0_10px_#22d3ee]" />
            <div className="absolute -top-4 text-[8px] sm:text-[9px] font-bold text-cyan-200 bg-black/70 backdrop-blur-sm px-1.5 py-0.5 rounded whitespace-nowrap">
              UUV-{agent.id}
            </div>
          </div>
        </div>
      ))}

      {/* HUD Overlay - Top */}
      <div className="absolute top-3 left-3 z-20 pointer-events-none">
        <div className="flex items-center gap-2 px-2.5 py-1 bg-black/60 backdrop-blur-sm rounded border border-white/10 text-[9px] font-mono text-cyan-400">
          <Navigation size={10} />
          <span>GRID: 50x50</span>
          <span className="text-gray-600">|</span>
          <span className="text-gray-400">{agents?.length || 0} Units</span>
        </div>
      </div>

      {/* HUD Overlay - Bottom */}
      {agents && agents.length > 0 && (
        <div className="absolute bottom-3 right-3 z-20 pointer-events-none">
          <div className="px-2.5 py-1 bg-black/60 backdrop-blur-sm rounded border border-white/10 text-[9px] font-mono text-gray-500">
            Base64 Matplotlib Render
          </div>
        </div>
      )}
    </div>
  );
};
