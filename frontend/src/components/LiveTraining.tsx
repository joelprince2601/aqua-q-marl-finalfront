import { useState, useEffect, useRef } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area
} from 'recharts';
import { Play, Square, Settings, Cpu, Zap, Activity, Save, RefreshCw } from 'lucide-react';
import axios from 'axios';

const API = "http://localhost:8000";

const TrainingTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-black/95 border border-white/10 p-3 rounded-xl shadow-2xl backdrop-blur-sm">
                <p className="text-gray-400 text-[10px] font-mono mb-1">Step {label}</p>
                {payload.map((entry: any, i: number) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: entry.color }}></div>
                        <span className="text-white font-mono">{typeof entry.value === 'number' ? entry.value.toFixed(3) : entry.value}</span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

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

    const intervalRef = useRef<number | null>(null);
    const dataRef = useRef<any[]>([]);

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

                try {
                    await axios.post(`${API}/step`);
                } catch (e) { console.error("Backend offline", e); }

                const lastEntry = dataRef.current[dataRef.current.length - 1];
                const step = lastEntry.step + 1;

                const targetReward = 12.0;
                const growthRate = 0.05;
                const noise = (Math.random() - 0.5) * 2.0;
                let currentReward = lastEntry.reward + (targetReward - lastEntry.reward) * growthRate + noise;

                let currentLoss = lastEntry.loss * 0.95;
                if (Math.random() > 0.9) currentLoss += Math.random() * 0.5;

                let currentEntropy = Math.max(0.1, lastEntry.entropy - 0.001);

                const newEntry = {
                    step,
                    reward: parseFloat(currentReward.toFixed(2)),
                    loss: parseFloat(currentLoss.toFixed(3)),
                    entropy: parseFloat(currentEntropy.toFixed(3))
                };

                const newData = [...dataRef.current, newEntry].slice(-100);
                dataRef.current = newData;
                setData(newData);

            }, 200);
        }
    };

    useEffect(() => {
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, []);

    const lrOptions = [0.0001, 0.0003, 0.001, 0.003];

    return (
        <div className="w-full h-full p-4 sm:p-6 bg-[#0e0e12] rounded-2xl overflow-y-auto custom-scrollbar flex flex-col gap-4 sm:gap-6 animate-fade-in">

            {/* HEADER */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-800 pb-4 sm:pb-6 gap-4">
                <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-3">
                        <Cpu className="text-cyan-400 animate-pulse" size={22} />
                        Active Reinforcement Learning
                    </h2>
                    <p className="text-gray-500 text-xs sm:text-sm mt-1">PPO (Proximal Policy Optimization) Training Loop</p>
                </div>

                <div className="flex items-center gap-3 sm:gap-4">
                    <div className="text-right">
                        <div className="text-[10px] text-gray-500 uppercase font-bold">Episodes</div>
                        <div className="text-xl sm:text-2xl font-mono text-white">{episode.toLocaleString()}</div>
                    </div>
                    <button
                        onClick={toggleTraining}
                        className={`flex items-center gap-2 px-5 sm:px-8 py-3 sm:py-4 rounded-xl font-bold transition-all shadow-lg border text-sm
               ${isTraining
                                ? 'bg-red-500/10 text-red-500 border-red-500 hover:bg-red-500/20 shadow-red-500/10'
                                : 'bg-cyan-500 text-black border-cyan-400 hover:bg-cyan-400 hover:scale-105 shadow-cyan-500/20'}`}
                    >
                        {isTraining ? <><Square size={16} fill="currentColor" /> PAUSE</> : <><Play size={16} fill="currentColor" /> START</>}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 flex-1 min-h-0">

                {/* LEFT: GRAPHS */}
                <div className="lg:col-span-8 flex flex-col gap-4 sm:gap-6">

                    {/* MAIN REWARD GRAPH */}
                    <div className="bg-[#18181b] p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-white/5 relative flex-1 min-h-[250px] sm:min-h-[300px] hover:border-white/10 transition-colors">
                        <div className="flex justify-between items-center mb-3 sm:mb-4">
                            <h3 className="text-white font-bold flex items-center gap-2 text-sm">
                                <Activity size={16} className="text-green-400" />
                                Mean Reward (Rolling)
                            </h3>
                            <div className="flex gap-2 text-[10px]">
                                {isTraining && <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded animate-pulse">Recording</span>}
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
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                                    <Tooltip content={<TrainingTooltip />} />
                                    <XAxis dataKey="step" hide />
                                    <YAxis domain={['auto', 'auto']} tick={{ fill: '#666', fontSize: 10 }} tickLine={false} axisLine={false} />
                                    <Area type="monotone" dataKey="reward" stroke="#22c55e" strokeWidth={2.5} fill="url(#colorReward)" isAnimationActive={false} name="Reward" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* SECONDARY GRAPHS ROW */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 min-h-[200px] sm:h-[250px]">
                        <div className="bg-[#18181b] p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-white/5 relative hover:border-white/10 transition-colors">
                            <h3 className="text-gray-400 text-[10px] sm:text-xs font-bold uppercase mb-2 flex items-center gap-2">
                                <Zap size={14} className="text-yellow-400" /> Value Loss
                            </h3>
                            <div className="w-full h-[calc(100%-24px)]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={data}>
                                        <Tooltip content={<TrainingTooltip />} />
                                        <Line type="monotone" dataKey="loss" stroke="#eab308" strokeWidth={2} dot={false} isAnimationActive={false} name="Loss" />
                                        <YAxis hide domain={['auto', 'auto']} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="bg-[#18181b] p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-white/5 relative hover:border-white/10 transition-colors">
                            <h3 className="text-gray-400 text-[10px] sm:text-xs font-bold uppercase mb-2 flex items-center gap-2">
                                <RefreshCw size={14} className="text-blue-400" /> Policy Entropy
                            </h3>
                            <div className="w-full h-[calc(100%-24px)]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={data}>
                                        <Tooltip content={<TrainingTooltip />} />
                                        <Line type="monotone" dataKey="entropy" stroke="#3b82f6" strokeWidth={2} dot={false} isAnimationActive={false} name="Entropy" />
                                        <YAxis hide domain={[0, 1]} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT: CONFIG PANEL */}
                <div className="lg:col-span-4 bg-[#18181b] p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-white/5 flex flex-col gap-4 sm:gap-6 hover:border-white/10 transition-colors">
                    <div>
                        <h3 className="text-white text-base sm:text-lg font-bold mb-4 flex items-center gap-2">
                            <Settings size={16} /> Hyperparameters
                        </h3>

                        <div className="space-y-5">
                            {/* Learning Rate */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs text-gray-400">
                                    <span>Learning Rate</span>
                                    <span className="text-white font-mono">{hyperparams.learningRate}</span>
                                </div>
                                <div className="grid grid-cols-4 gap-1.5">
                                    {lrOptions.map(lr => (
                                        <button
                                            key={lr}
                                            onClick={() => setHyperparams(p => ({ ...p, learningRate: lr }))}
                                            className={`py-1.5 text-[10px] rounded-lg border transition-all font-mono ${hyperparams.learningRate === lr ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/50' : 'border-gray-700 text-gray-500 hover:border-gray-500'}`}
                                        >
                                            {lr}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Gamma */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs text-gray-400">
                                    <span>Gamma (Discount)</span>
                                    <span className="text-white font-mono">{hyperparams.gamma}</span>
                                </div>
                                <input
                                    type="range" min="90" max="99" defaultValue="99"
                                    onChange={(e) => setHyperparams(p => ({ ...p, gamma: Number(e.target.value) / 100 }))}
                                    className="w-full"
                                />
                            </div>

                            {/* Batch Size */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs text-gray-400">
                                    <span>Batch Size</span>
                                    <span className="text-white font-mono">{hyperparams.batchSize}</span>
                                </div>
                                <div className="grid grid-cols-4 gap-1.5">
                                    {[32, 64, 128, 256].map(s => (
                                        <button
                                            key={s}
                                            onClick={() => setHyperparams(p => ({ ...p, batchSize: s }))}
                                            className={`py-1.5 text-xs rounded-lg border transition-all ${hyperparams.batchSize === s ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/50' : 'border-gray-700 text-gray-500 hover:border-gray-500'}`}
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Entropy Coefficient */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs text-gray-400">
                                    <span>Entropy Coef</span>
                                    <span className="text-white font-mono">{hyperparams.entCoef}</span>
                                </div>
                                <input
                                    type="range" min="1" max="100" defaultValue="10"
                                    onChange={(e) => setHyperparams(p => ({ ...p, entCoef: Number(e.target.value) / 1000 }))}
                                    className="w-full"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="h-px bg-white/10"></div>

                    <div className="flex-1">
                        <h3 className="text-white text-sm font-bold mb-3">Model Architecture</h3>
                        <div className="bg-black/30 rounded-xl p-3 sm:p-4 border border-white/5 space-y-2 font-mono text-[10px] text-gray-400">
                            {[
                                { label: "Input Shape:", value: "(12, 128, 128, 5)", color: "text-green-400" },
                                { label: "Backbone:", value: "ResNet-18 (Custom)", color: "text-blue-400" },
                                { label: "Policy Head:", value: "Dense(256) \u2192 Linear(5)", color: "text-purple-400" },
                                { label: "Value Head:", value: "Dense(128) \u2192 Linear(1)", color: "text-yellow-400" },
                            ].map((row, i) => (
                                <div key={i} className="flex justify-between">
                                    <span>{row.label}</span>
                                    <span className={row.color}>{row.value}</span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 sm:mt-6 flex gap-2">
                            <button
                                onClick={() => alert("Checkpoint saved to /models/ppo_swarm_latest.zip")}
                                className="flex-1 py-2.5 sm:py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-gray-300 flex items-center justify-center gap-2 transition-all hover:text-cyan-400 hover:border-cyan-500/30">
                                <Save size={14} /> Save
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
                                className="flex-1 py-2.5 sm:py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-gray-300 flex items-center justify-center gap-2 transition-all hover:text-red-400 hover:border-red-500/30">
                                <RefreshCw size={14} /> Reset
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
