import { useState, useEffect } from 'react';
import axios from 'axios';
import { GridMap } from './components/GridMap';
import { LocalGrid } from './components/LocalGrid';
import { convertUnit, LAYERS } from './lib/constants';
import { Play, Square, RotateCcw, Cpu, Wifi, Battery, Crosshair, Calendar, AlertTriangle, Droplet, Thermometer, Zap, Globe, Map, LayoutDashboard } from 'lucide-react';
import { InteractiveSim } from './components/InteractiveSim';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';

import { LiveTraining } from './components/LiveTraining';
import { LandingPage } from './components/LandingPage';

const API = "http://localhost:8000";

function App() {
  const [data, setData] = useState<any>(null);
  const [activeLayer, setActiveLayer] = useState(0);
  const [selectedAgentId, setSelectedAgentId] = useState(0);
  const [running, setRunning] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(1);
  const [viewMode, setViewMode] = useState<'2D' | '3D' | 'Dashboard' | 'Training'>('Dashboard');
  const [showLanding, setShowLanding] = useState(true);

  const updateState = async () => {
    try {
      const res = await axios.post(`${API}/state`, { layer: activeLayer });
      setData(res.data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { updateState(); }, [activeLayer]);

  useEffect(() => {
    let interval: any;
    if (running) {
      interval = setInterval(async () => {
        await axios.post(`${API}/step`);
        updateState();
      }, 200);
    }
    return () => clearInterval(interval);
  }, [running, activeLayer]);

  const changeMonth = async (m: number) => {
    setSelectedMonth(m);
    await axios.post(`${API}/set_month`, { month: m });
    updateState();
  };

  const reset = async () => {
    setRunning(false);
    await axios.post(`${API}/reset`);
    updateState();
  };

  const selectedAgent = data?.agents.find((a: any) => a.id === selectedAgentId);
  const localGrid = data?.local_grids ? data.local_grids[selectedAgentId] : null;

  // --- SCIENTIFIC UI MAPPING ---
  const getStatusColor = (status: string) => {
    if (status.includes("DEAD ZONE")) return "bg-red-600/20 text-red-500 border-red-500 animate-pulse";
    if (status.includes("SEVERE ALGAL")) return "bg-orange-500/20 text-orange-400 border-orange-500";
    if (status.includes("EUTROPHICATION")) return "bg-yellow-500/20 text-yellow-400 border-yellow-500";
    if (status.includes("ACIDIFICATION")) return "bg-pink-500/20 text-pink-400 border-pink-500";
    if (status.includes("HEATWAVE")) return "bg-rose-500/20 text-rose-400 border-rose-500";
    return "bg-cyan-900/20 text-cyan-400 border-cyan-500"; // Normal
  };

  const getStatusIcon = (status: string) => {
    if (status.includes("DEAD") || status.includes("ACID")) return <AlertTriangle size={20} />;
    if (status.includes("HEATWAVE")) return <Thermometer size={20} />;
    if (status.includes("ALGAL") || status.includes("EUTRO")) return <Zap size={20} />;
    return <Droplet size={20} />;
  };

  if (showLanding) {
    return <LandingPage onEnter={() => setShowLanding(false)} />;
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans p-6 selection:bg-cyan-500/30">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
          <h1 className="text-xl font-display font-bold tracking-widest uppercase text-white/90">
            AquaQ Analytics <span className="text-cyan-600 mx-2">//</span> Mission Control
          </h1>
        </div>

        {/* SEASONAL CONTROLS */}
        <div className="flex flex-col items-center bg-white/5 px-6 py-2 rounded-full border border-white/10 w-1/3 backdrop-blur-sm hover:border-cyan-500/30 transition-colors">
          <div className="flex justify-between w-full text-xs text-gray-400 mb-1 font-mono tracking-wider">
            <span>JAN</span>
            <span className="text-cyan-400 flex items-center gap-2">
              <Calendar size={12} /> CYCLE: {selectedMonth}
            </span>
            <span>DEC</span>
          </div>
          <input
            type="range" min="1" max="12" step="1"
            value={selectedMonth}
            onChange={(e) => changeMonth(Number(e.target.value))}
            className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
        </div>

        <div className="flex gap-2">
          {/* VIEW TOGGLE */}
          <div className="flex bg-white/5 rounded-full border border-white/10 p-1 mr-2 backdrop-blur-sm">
            <button
              onClick={() => setViewMode('Dashboard')}
              className={`px-4 py-1.5 rounded-full flex items-center gap-2 text-xs font-bold transition-all uppercase tracking-wider ${viewMode === 'Dashboard' ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/30' : 'text-gray-500 hover:text-white'}`}
            >
              <LayoutDashboard size={14} /> Data
            </button>
            <button
              onClick={() => setViewMode('3D')}
              className={`px-4 py-1.5 rounded-full flex items-center gap-2 text-xs font-bold transition-all uppercase tracking-wider ${viewMode === '3D' ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/30' : 'text-gray-500 hover:text-white'}`}
            >
              <Globe size={14} /> Sim
            </button>
            <button
              onClick={() => setViewMode('2D')}
              className={`px-4 py-1.5 rounded-full flex items-center gap-2 text-xs font-bold transition-all uppercase tracking-wider ${viewMode === '2D' ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/30' : 'text-gray-500 hover:text-white'}`}
            >
              <Map size={14} /> Map
            </button>
            <button
              onClick={() => setViewMode('Training')}
              className={`px-4 py-1.5 rounded-full flex items-center gap-2 text-xs font-bold transition-all uppercase tracking-wider ${viewMode === 'Training' ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/30' : 'text-gray-500 hover:text-white'}`}
            >
              <Cpu size={14} /> Train
            </button>
          </div>

          <button onClick={() => setRunning(!running)} className={`flex items-center gap-2 px-6 py-2 rounded-full font-bold text-xs uppercase tracking-wider transition-all border ${running ? 'bg-red-500/10 text-red-500 border-red-500/50 hover:bg-red-500/20' : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/50 hover:bg-cyan-500/20'}`}>
            {running ? <><Square size={14} /> Terminate</> : <><Play size={14} /> Execute</>}
          </button>
          <button onClick={reset} className="p-2 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 text-gray-400 hover:text-white transition-colors">
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 h-[calc(100vh-140px)]">

        {/* LEFT: MAIN MAP */}
        {/* LEFT: MAIN MAP or 3D SIM */}
        <div className="col-span-8 flex flex-col gap-4">
          {viewMode === '2D' ? (
            <>
              <GridMap mapImage={data?.map_image} agents={data?.agents} />

              {/* Layer Controls - Only for 2D map as 3D has internal controls */}
              <div className="flex gap-2 bg-white/5 p-2 rounded-xl border border-white/10 overflow-x-auto">
                {Object.entries(LAYERS).map(([id, layer]: any) => (
                  <button
                    key={id}
                    onClick={() => setActiveLayer(Number(id))}
                    className={`flex-1 py-3 px-4 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all border
                                ${activeLayer === Number(id)
                        ? 'bg-cyan-950 text-cyan-400 border-cyan-500/50 shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                        : 'bg-transparent text-gray-500 border-transparent hover:bg-white/5 hover:text-gray-300'}`}
                  >
                    {layer.name}
                  </button>
                ))}
              </div>
            </>
          ) : viewMode === '3D' ? (
            <InteractiveSim />
          ) : viewMode === 'Training' ? (
            <LiveTraining />
          ) : (
            <AnalyticsDashboard data={data} activeLayer={activeLayer} />
          )}
        </div>

        {/* RIGHT: AGENT TELEMETRY */}
        <div className="col-span-4 flex flex-col gap-4">

          {selectedAgent ? (
            <div className="flex flex-col gap-4 h-full">

              {/* AGENT SELECTOR */}
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {data.agents.map((a: any) => (
                  <button
                    key={a.id}
                    onClick={() => setSelectedAgentId(a.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all text-[10px] font-bold uppercase tracking-wider
                                ${selectedAgentId === a.id
                        ? 'bg-cyan-500 text-black border-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                        : 'bg-white/5 border-white/10 text-gray-500 hover:bg-white/10'}`}
                  >
                    <Wifi size={10} /> UNIT-{a.id}
                  </button>
                ))}
              </div>

              {/* --- SECTOR ANALYSIS CARD (SCIENTIFIC) --- */}
              <div className={`p-6 rounded-2xl border flex flex-col items-center text-center transition-all bg-white/5 backdrop-blur-md ${getStatusColor(selectedAgent.status)}`}>
                <div className="text-[9px] uppercase font-bold tracking-[0.2em] mb-2 opacity-60">
                  Sector Classification
                </div>
                <div className="text-xl font-display font-medium flex items-center gap-3">
                  {getStatusIcon(selectedAgent.status)}
                  {selectedAgent.status}
                </div>
              </div>

              {/* VISUAL CORTEX (Local Grid) */}
              <LocalGrid grid={localGrid} layerId={activeLayer} />

              {/* VITAL SIGNS */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/5 p-4 rounded-2xl border border-white/10 backdrop-blur-sm">
                  <div className="text-[9px] text-gray-500 uppercase font-bold tracking-widest mb-2 flex items-center gap-2">
                    <Crosshair size={10} /> Vector
                  </div>
                  <div className="text-2xl font-mono text-white/90">
                    {selectedAgent.r}<span className="text-gray-600 mx-1">:</span>{selectedAgent.c}
                  </div>
                </div>
                <div className="bg-white/5 p-4 rounded-2xl border border-white/10 backdrop-blur-sm">
                  <div className="text-[9px] text-gray-500 uppercase font-bold tracking-widest mb-2 flex items-center gap-2">
                    <Battery size={10} /> Power
                  </div>
                  <div className={`text-2xl font-mono font-bold ${selectedAgent.battery < 0.3 ? 'text-red-500' : 'text-cyan-400'}`}>
                    {(selectedAgent.battery * 100).toFixed(0)}%
                  </div>
                </div>
              </div>

              {/* SENSOR ARRAY */}
              <div className="bg-white/5 p-5 rounded-2xl border border-white/10 backdrop-blur-sm">
                <div className="text-[9px] text-gray-500 uppercase tracking-[0.2em] mb-4 font-bold border-b border-white/5 pb-2">Live Telemetry Stream</div>
                <div className="grid grid-cols-5 gap-2 text-center">
                  {selectedAgent.sensors.map((val: number, idx: number) => (
                    <div key={idx} className="bg-black/40 rounded-lg p-2 border border-white/5">
                      <div className="text-[7px] text-gray-500 mb-1 uppercase tracking-wider">{Object.values(LAYERS)[idx].name.slice(0, 3)}</div>
                      <div className="text-[10px] font-mono text-cyan-400 font-bold">
                        {convertUnit(val, idx)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="p-10 text-center text-gray-500 animate-pulse">Establishing Uplink...</div>
          )}
        </div>

      </div>
    </div>
  );
}

export default App;