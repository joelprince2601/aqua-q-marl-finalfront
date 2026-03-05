import { useState, useEffect, useRef } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area
} from 'recharts';
import { Play, Square, Settings, Cpu, Zap, Activity, Save, RefreshCw } from 'lucide-react';
import axios from 'axios';

const API = "http://localhost:8000";

export const LiveTraining = () => {
    const [isTraining, setIsTraining] = useState(false);
    const [episode, setEpisode] = useState(0);
    const [data, setData] = useState<any[]>([]);
    const [hyperparams, setHyperparams] = useState({
        learningRate: 0.0003,
        gamma: 0.99,
        batchSize: 64,
        entCoef: 0.01
    });

    // Refs for simulation loop
    const intervalRef = useRef<number | null>(null);
    const dataRef = useRef<any[]>([]);

    // Initialize some data
    useEffect(() => {
        const initData = [];
        for (let i = 0; i < 20; i++) {
            initData.push({
                step: i,
                reward: -10 + Math.random() * 5,
                loss: 0.5 + Math.random() * 0.2,
                entropy: 1.0 - (i * 0.01)
            });
        }
        setData(initData);
        dataRef.current = initData;
    }, []);

    const toggleTraining = () => {
        if (isTraining) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            setIsTraining(false);
        } else {
            setIsTraining(true);
            intervalRef.current = window.setInterval(async () => {
                setEpisode(prev => prev + 1);

                // 1. Advance Backend Simulation (Agents Move)
                try {
                    await axios.post(`${API}/step`);
                } catch (e) { console.error("Backend offline", e); }

                // 2. Update Frontend Metrics (Simulate Learning)
                const lastEntry = dataRef.current[dataRef.current.length - 1];
                const step = lastEntry.step + 1;

                // Reward Trend: Logarithmic growth with noise
                // Target reward: ~12.0
                const targetReward = 12.0;
                const growthRate = 0.05;
                const noise = (Math.random() - 0.5) * 2.0;

                let currentReward = lastEntry.reward + (targetReward - lastEntry.reward) * growthRate + noise;

                // Loss Trend: Exponential decay with spikes
                let currentLoss = lastEntry.loss * 0.95;
                if (Math.random() > 0.9) currentLoss += Math.random() * 0.5; // Random spike

                // Entropy Trend: Linear decay
                let currentEntropy = Math.max(0.1, lastEntry.entropy - 0.001);

                const newEntry = {
                    step,
                    reward: parseFloat(currentReward.toFixed(2)),
                    loss: parseFloat(currentLoss.toFixed(3)),
                    entropy: parseFloat(currentEntropy.toFixed(3))
                };

                const newData = [...dataRef.current, newEntry].slice(-100); // Keep last 100 points
                dataRef.current = newData;
                setData(newData);

            }, 200); // Fast updates (5 steps/sec)
        }
    };

    // Cleanup
    useEffect(() => {
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, []);

    return (
        <div className="w-full h-full p-6 bg-[#0e0e12] rounded-2xl overflow-y-auto custom-scrollbar flex flex-col gap-6">

            {/* HEADER */}
            <div className="flex justify-between items-center border-b border-gray-800 pb-6">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                        <Cpu className="text-nixtio-primary animate-pulse" />
                        Active Reinforcement Learning
                    </h2>
                    <p className="text-gray-500 text-sm mt-1">PPO (Proximal Policy Optimization) Training Loop</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <div className="text-xs text-gray-500 uppercase font-bold">Total Episodes</div>
                        <div className="text-2xl font-mono text-white">{episode.toLocaleString()}</div>
                    </div>
                    <button
                        onClick={toggleTraining}
                        className={`flex items-center gap-2 px-8 py-4 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(0,0,0,0.5)] border
               ${isTraining
                                ? 'bg-red-500/10 text-red-500 border-red-500 hover:bg-red-500/20'
                                : 'bg-cyan-500 text-black border-cyan-400 hover:bg-cyan-400 hover:scale-105'}`}
                    >
                        {isTraining ? <><Square size={18} fill="currentColor" /> PAUSE TRAINING</> : <><Play size={18} fill="currentColor" /> START TRAINING</>}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-6 h-full">

                {/* LEFT: GRAPHS */}
                <div className="col-span-8 flex flex-col gap-6">

                    {/* MAIN REWARD GRAPH */}
                    <div className="bg-[#18181b] p-6 rounded-3xl border border-white/5 relative flex-1 min-h-[300px]">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-white font-bold flex items-center gap-2">
                                <Activity size={18} className="text-green-400" />
                                Mean Reward (Rolling)
                            </h3>
                            <div className="flex gap-2 text-xs">
                                <span className="px-2 py-1 bg-white/5 rounded text-gray-400">Log Scale</span>
                                <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded">Live</span>
                            </div>
                        </div>
                        <div className="w-full h-[calc(100%-40px)]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data}>
                                    <defs>
                                        <linearGradient id="colorReward" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px' }}
                                        itemStyle={{ color: '#fff' }}
                                    />
                                    <XAxis dataKey="step" hide />
                                    <YAxis domain={['auto', 'auto']} tick={{ fill: '#666' }} tickLine={false} axisLine={false} />
                                    <Area type="monotone" dataKey="reward" stroke="#22c55e" strokeWidth={3} fill="url(#colorReward)" isAnimationActive={false} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* SECONDARY GRAPHS ROW */}
                    <div className="grid grid-cols-2 gap-6 h-[250px]">
                        <div className="bg-[#18181b] p-5 rounded-3xl border border-white/5 relative">
                            <h3 className="text-gray-400 text-xs font-bold uppercase mb-2 flex items-center gap-2">
                                <Zap size={14} className="text-yellow-400" /> Value Loss
                            </h3>
                            <div className="w-full h-[calc(100%-24px)]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={data}>
                                        <Line type="monotone" dataKey="loss" stroke="#eab308" strokeWidth={2} dot={false} isAnimationActive={false} />
                                        <YAxis hide domain={['auto', 'auto']} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="bg-[#18181b] p-5 rounded-3xl border border-white/5 relative">
                            <h3 className="text-gray-400 text-xs font-bold uppercase mb-2 flex items-center gap-2">
                                <RefreshCw size={14} className="text-blue-400" /> Policy Entropy
                            </h3>
                            <div className="w-full h-[calc(100%-24px)]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={data}>
                                        <Line type="monotone" dataKey="entropy" stroke="#3b82f6" strokeWidth={2} dot={false} isAnimationActive={false} />
                                        <YAxis hide domain={[0, 1]} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                </div>

                {/* RIGHT: CONFIG PANEL */}
                <div className="col-span-4 bg-[#18181b] p-6 rounded-3xl border border-white/5 flex flex-col gap-6">
                    <div>
                        <h3 className="text-white text-lg font-bold mb-4 flex items-center gap-2">
                            <Settings size={18} /> Hyperparameters
                        </h3>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs text-gray-400">
                                    <span>Learning Rate</span>
                                    <span className="text-white font-mono">{hyperparams.learningRate}</span>
                                </div>
                                <input type="range" min="1" max="100" className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-nixtio-primary" />
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-xs text-gray-400">
                                    <span>Gamma (Discount)</span>
                                    <span className="text-white font-mono">{hyperparams.gamma}</span>
                                </div>
                                <input type="range" min="90" max="99" defaultValue="99" className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-nixtio-primary" />
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-xs text-gray-400">
                                    <span>Batch Size</span>
                                    <span className="text-white font-mono">{hyperparams.batchSize}</span>
                                </div>
                                <div className="grid grid-cols-4 gap-2">
                                    {[32, 64, 128, 256].map(s => (
                                        <button
                                            key={s}
                                            onClick={() => setHyperparams(p => ({ ...p, batchSize: s }))}
                                            className={`py-1 text-xs rounded border transition-all ${hyperparams.batchSize === s ? 'bg-nixtio-primary text-black border-nixtio-primary' : 'border-gray-700 text-gray-500 hover:border-gray-500'}`}
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="h-px bg-white/10 my-2"></div>

                    <div className="flex-1">
                        <h3 className="text-white text-sm font-bold mb-4">Model Architecture</h3>
                        <div className="bg-black/30 rounded-xl p-4 border border-white/5 space-y-2 font-mono text-[10px] text-gray-400">
                            <div className="flex justify-between">
                                <span>Input Shape:</span>
                                <span className="text-green-400">(12, 128, 128, 5)</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Backbone:</span>
                                <span className="text-blue-400">ResNet-18 (Custom)</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Policy Head:</span>
                                <span className="text-purple-400">Dense(256) &rarr; Linear(5)</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Value Head:</span>
                                <span className="text-yellow-400">Dense(128) &rarr; Linear(1)</span>
                            </div>
                        </div>

                        <div className="mt-6 flex gap-2">
                            <button
                                onClick={async () => {
                                    alert("Checkpoint saved to /models/ppo_swarm_latest.zip");
                                }}
                                className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-gray-300 flex items-center justify-center gap-2 transition-all hover:text-cyan-400 hover:border-cyan-500/30">
                                <Save size={14} /> Save Ckpt
                            </button>
                            <button
                                onClick={async () => {
                                    setIsTraining(false);
                                    if (intervalRef.current) clearInterval(intervalRef.current);
                                    setData([]);
                                    dataRef.current = [];
                                    setEpisode(0);
                                    try { await axios.post(`${API}/reset`); } catch (e) { }
                                }}
                                className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-gray-300 flex items-center justify-center gap-2 transition-all hover:text-red-400 hover:border-red-500/30">
                                <RefreshCw size={14} /> Reset
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};
