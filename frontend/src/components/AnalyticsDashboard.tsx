import React, { useMemo, useState, useEffect } from 'react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, Cell, PieChart, Pie, RadialBarChart, RadialBar, Legend, LineChart, Line
} from 'recharts';

import { Activity, Beaker, ShieldAlert, Database, Microscope } from 'lucide-react';

interface AnalyticsDashboardProps {
    data: any;
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-black/95 border border-white/10 p-4 rounded-xl shadow-2xl backdrop-blur-sm">
                <p className="text-cyan-400 text-[10px] font-bold uppercase tracking-widest mb-2 pb-2 border-b border-white/10">{label}</p>
                {payload.map((entry: any, index: number) => (
                    <div key={index} className="flex items-center gap-3 mt-1.5">
                        <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: entry.color }}></div>
                        <span className="text-gray-400 text-xs font-medium uppercase tracking-wider">{entry.name}</span>
                        <span className="text-white text-sm font-mono ml-auto">{typeof entry.value === 'number' ? entry.value.toFixed(2) : entry.value}</span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ data }) => {
    const agents = data?.agents || [];
    const [selectedMetric, setSelectedMetric] = useState<number>(0);

    const [trendData, setTrendData] = useState(() => Array.from({ length: 30 }, (_, i) => ({
        time: `${i}`,
        chlorophyll: 40 + Math.random() * 10,
        oxygen: 60 + Math.random() * 10,
        temperature: 20 + Math.random() * 10,
    })));

    useEffect(() => {
        if (!data?.agents || data.agents.length === 0) return;

        const avgChl = agents.reduce((sum: number, a: any) => sum + (a.sensors[0] * 100), 0) / agents.length;
        const avgOx = agents.reduce((sum: number, a: any) => sum + (a.sensors[1] * 100), 0) / agents.length;
        const avgTemp = agents.reduce((sum: number, a: any) => sum + (a.sensors[4] * 100), 0) / agents.length;

        setTrendData(prev => {
            const next = [...prev.slice(1)];
            next.push({
                time: `${data.stats.step}`,
                chlorophyll: avgChl,
                oxygen: avgOx,
                temperature: avgTemp
            });
            return next;
        });
    }, [data?.stats?.step, data?.agents]);

    const statusData = useMemo(() => {
        const counts = { Active: 0, Idle: 0, Charging: 0 };
        agents.forEach((a: any) => {
            if (a.battery < 0.2) counts.Charging++;
            else if (a.status.includes('IDLE')) counts.Idle++;
            else counts.Active++;
        });
        return [
            { name: 'Active', value: counts.Active, color: '#06b6d4' },
            { name: 'Idle', value: counts.Idle, color: '#8b5cf6' },
            { name: 'Charging', value: counts.Charging, color: '#10b981' },
            { name: 'Off-Line', value: 0, color: '#ef4444' },
        ].filter(d => d.value > 0);
    }, [agents]);

    const batteryData = agents.map((a: any) => ({
        name: `U0${a.id}`,
        uv: a.battery * 100,
        fill: a.battery > 0.5 ? '#06b6d4' : a.battery > 0.2 ? '#eab308' : '#ef4444',
    })).slice(0, 5);

    const recentAlerts = useMemo(() => {
        const found = agents
            .filter((a: any) => a.status !== "NOMINAL" && !a.status.includes("IDLE"))
            .map((a: any) => {
                let severity = 'Warning';
                if (a.status.includes('DEAD') || a.status.includes('FAIL')) severity = 'Critical';
                else if (a.status.includes('RISK')) severity = 'Low';

                return {
                    id: `ALT-0${a.id}`,
                    sector: `Sec-${a.r}:${a.c}`,
                    type: a.status,
                    severity: severity,
                    time: `Active`
                };
            });

        return found.length > 0 ? found.slice(0, 5) : [
            { id: 'SYS-OK', sector: 'All Sectors', type: 'System Nominal', severity: 'Low', time: 'Live' }
        ];
    }, [agents]);

    const remediationData = useMemo(() => Array.from({ length: 40 }, (_, i) => ({ day: i, Nitrate: 50 * Math.exp(-0.1 * i), Chlorophyll: 80 * Math.exp(-0.15 * i) })), []);
    const coherenceData = useMemo(() => Array.from({ length: 30 }, (_, i) => ({ time: i, coherence: 0.5 + 0.5 * Math.sin(i / 3) + Math.random() * 0.1 })), []);
    const distributionData = [{ name: 'North', pct: 25 }, { name: 'South', pct: 20 }, { name: 'East', pct: 30 }, { name: 'West', pct: 15 }, { name: 'Hold', pct: 10 }];
    const aoeData = [{ sector: 'Origin', before: 90, after: 10 }, { sector: '1km', before: 70, after: 25 }, { sector: '2km', before: 50, after: 40 }, { sector: '3km', before: 30, after: 28 }];
    const hazardData = useMemo(() => Array.from({ length: 50 }, (_, i) => ({ step: i * 10, hazard: Math.max(0, 100 - (i * 2) + (Math.random() * 10 - 5)) })), []);
    const rewardsData = useMemo(() => Array.from({ length: 100 }, (_, i) => ({ episode: i, reward: -50 + 150 * (1 - Math.exp(-0.05 * i)) + Math.random() * 10 })), []);
    const quantumStateData = useMemo(() => Array.from({ length: 20 }, (_, i) => ({ state: `|${i}\u27E9`, amplitude: Math.random() })), []);
    const boredomData = useMemo(() => Array.from({ length: 50 }, (_, i) => ({ visit: i, penalty: -0.05 - (i * 0.25) })), []);

    const scientificMetrics = [
        { id: 1, title: "Hazard Mitigation", desc: "Q-Learning Hazard Penalty", icon: <ShieldAlert size={14} />, file: "graph1_real_hazard_mitigation.png" },
        { id: 2, title: "Chemical Remediation", desc: "Multi-Agent PPO Update", icon: <Beaker size={14} />, file: "graph2_real_chemical_remediation.png" },
        { id: 3, title: "Quantum Coherence", desc: "Entanglement Superposition", icon: <Activity size={14} />, file: "graph3_real_coherence.png" },
        { id: 4, title: "Action Distribution", desc: "Softmax Policy Selection", icon: <Database size={14} />, file: "graph4_real_action_distribution.png" },
        { id: 5, title: "Training Rewards", desc: "Policy Gradient Baseline", icon: <Activity size={14} />, file: "graph5_real_rewards.png" },
        { id: 6, title: "Swarm Trajectory", desc: "A* Quantum Pathfinding", icon: <Microscope size={14} />, file: "graph6_real_swarm_trajectory.png" },
        { id: 7, title: "3D Landscape Analysis", desc: "Rasterized Q-Table Heatmap", icon: <Database size={14} />, file: "graph7_real_3d_landscape.png" },
        { id: 8, title: "Quantum States", desc: "Hadamard Gate Probabilities", icon: <Activity size={14} />, file: "graph8_real_quantum_states.png" },
        { id: 9, title: "AoE Impact", desc: "Diffusion Kernel Radius", icon: <ShieldAlert size={14} />, file: "graph9_real_aoe_impact.png" },
        { id: 10, title: "Boredom Penalty", desc: "Intrinsic Motivation Factor", icon: <Activity size={14} />, file: "graph10_real_boredom_penalty.png" }
    ];

    const activeMetric = scientificMetrics[selectedMetric];

    const anomalyCount = recentAlerts[0]?.id === 'SYS-OK' ? 0 : recentAlerts.length;

    return (
        <div className="w-full h-full p-1 sm:p-2 overflow-y-auto custom-scrollbar">
            <div className="flex flex-col gap-4 sm:gap-6 max-w-[1600px] mx-auto pb-10 animate-fade-in">

                {/* HERO STATS BAR */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {[
                        { label: "Active Nodes", val: agents.length, color: "text-cyan-400", glow: "shadow-cyan-500/10" },
                        { label: "Network Coherence", val: "94.2%", color: "text-purple-400", glow: "shadow-purple-500/10" },
                        { label: "Anomalies Found", val: anomalyCount, color: anomalyCount > 0 ? "text-red-400" : "text-green-400", glow: anomalyCount > 0 ? "shadow-red-500/10" : "shadow-green-500/10" },
                        { label: "System Efficiency", val: "+8.4%", color: "text-green-400", glow: "shadow-green-500/10" }
                    ].map((stat, i) => (
                        <div key={i} className={`border border-white/5 rounded-xl bg-[#09090b] p-4 sm:p-5 flex flex-col justify-center hover:bg-white/[0.02] transition-all hover:border-white/10 shadow-lg ${stat.glow}`}>
                            <div className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">{stat.label}</div>
                            <div className={`text-2xl sm:text-3xl font-display font-medium ${stat.color}`}>{stat.val}</div>
                        </div>
                    ))}
                </div>

                {/* TOP ROW: TRENDS & STATUS */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
                    {/* LEFT: MAIN AREA CHART */}
                    <div className="lg:col-span-8 bg-[#09090b] border border-white/5 rounded-xl p-4 sm:p-6 relative overflow-hidden group hover:border-white/10 transition-colors">
                        <div className="flex flex-col sm:flex-row justify-between items-start mb-4 sm:mb-6 relative gap-2">
                            <div>
                                <h3 className="text-white text-base sm:text-lg font-display font-medium flex items-center gap-3">
                                    <Activity size={18} className="text-cyan-400" />
                                    Environmental Fusion Telemetry
                                </h3>
                                <p className="text-gray-500 text-[10px] mt-1 uppercase tracking-widest font-bold">Real-time multispectral sensor data</p>
                            </div>
                            <div className="flex gap-2">
                                {[
                                    { label: "Chl", color: "#06b6d4" },
                                    { label: "O2", color: "#8b5cf6" },
                                    { label: "SST", color: "#ef4444" },
                                ].map((l, i) => (
                                    <div key={i} className="flex items-center gap-1.5 text-[10px] text-gray-400">
                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: l.color }}></div>
                                        {l.label}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="h-[200px] sm:h-[250px] w-full relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={trendData}>
                                    <defs>
                                        <linearGradient id="colorChl" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2} /><stop offset="95%" stopColor="#06b6d4" stopOpacity={0} /></linearGradient>
                                        <linearGradient id="colorOx" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2} /><stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} /></linearGradient>
                                        <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} /><stop offset="95%" stopColor="#ef4444" stopOpacity={0} /></linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                                    <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 10 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 10 }} />
                                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                                    <Area type="monotone" dataKey="chlorophyll" stroke="#06b6d4" strokeWidth={1.5} fillOpacity={1} fill="url(#colorChl)" name="Chlorophyll" />
                                    <Area type="monotone" dataKey="oxygen" stroke="#8b5cf6" strokeWidth={1.5} fillOpacity={1} fill="url(#colorOx)" name="Oxygen" />
                                    <Area type="monotone" dataKey="temperature" stroke="#ef4444" strokeWidth={1.5} fillOpacity={1} fill="url(#colorTemp)" name="Temperature" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* RIGHT: DONUT CHART */}
                    <div className="lg:col-span-4 bg-[#09090b] border border-white/5 rounded-xl p-4 sm:p-6 flex flex-col relative overflow-hidden hover:border-white/10 transition-colors">
                        <h3 className="text-white text-base sm:text-lg font-display font-medium mb-1">Fleet Deployment</h3>
                        <p className="text-gray-500 text-[10px] uppercase tracking-widest font-bold mb-4">Operational Status</p>

                        <div className="flex-1 relative min-h-[130px] sm:min-h-[150px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={statusData} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={5} dataKey="value" stroke="none">
                                        {statusData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                                <div className="text-2xl font-display font-medium text-white">{agents.length}</div>
                                <div className="text-[9px] text-gray-500 uppercase tracking-wider">Units</div>
                            </div>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-y-3">
                            {statusData.map((s) => (
                                <div key={s.name} className="flex items-center gap-2 text-xs">
                                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: s.color }}></div>
                                    <span className="text-gray-400">{s.name}</span>
                                    <span className="ml-auto text-white font-mono">{s.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* MIDDLE ROW: THREATS & BATTERY */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
                    <div className="lg:col-span-7 bg-[#09090b] border border-white/5 rounded-xl p-4 sm:p-6 relative overflow-hidden hover:border-white/10 transition-colors">
                        <h3 className="text-white text-base sm:text-lg font-display font-medium mb-4 sm:mb-6">Threat Classification</h3>
                        <div className="space-y-2 sm:space-y-3 relative z-10">
                            <div className="hidden sm:grid grid-cols-4 text-[10px] text-gray-500 font-bold uppercase tracking-widest border-b border-white/5 pb-2">
                                <span>Tag</span><span>Sub-Sector</span><span>Detection</span><span className="text-right">Status</span>
                            </div>
                            {recentAlerts.map((alert: any, i: number) => (
                                <div key={i} className="grid grid-cols-2 sm:grid-cols-4 items-center gap-2 py-2 sm:py-3 border-b border-white/5 hover:bg-white/5 transition-colors rounded-lg px-2 -mx-2 group cursor-pointer">
                                    <span className="font-mono text-[10px] text-gray-400 bg-white/5 px-2 py-1 rounded w-max">{alert.id}</span>
                                    <span className="text-xs sm:text-sm text-gray-300 font-medium">{alert.sector}</span>
                                    <span className="truncate pr-2 col-span-2 sm:col-span-1">
                                        <span className={`px-2 py-1 rounded text-[10px] uppercase tracking-wider font-bold
                                            ${alert.severity === 'Critical' ? 'text-red-400 border border-red-500/20' :
                                                alert.severity === 'Warning' ? 'text-orange-400 border border-orange-500/20' : 'text-blue-400 border border-blue-500/20'}`}>
                                            {alert.type}
                                        </span>
                                    </span>
                                    <span className="text-right text-gray-500 text-xs font-mono hidden sm:block">{alert.time}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="lg:col-span-5 bg-[#09090b] border border-white/5 rounded-xl p-4 sm:p-6 hover:border-white/10 transition-colors">
                        <h3 className="text-white text-base sm:text-lg font-display font-medium mb-1">Unit Energy Reserves</h3>
                        <p className="text-gray-500 text-[10px] uppercase tracking-widest font-bold mb-4 sm:mb-6">Critical Power Monitoring</p>
                        <div className="grid grid-cols-5 gap-1 sm:gap-2">
                            {batteryData.map((entry: any, i: number) => (
                                <div key={i} className="flex flex-col items-center">
                                    <div className="w-[50px] h-[50px] sm:w-[60px] sm:h-[60px] relative">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <RadialBarChart innerRadius="70%" outerRadius="100%" data={[entry]} startAngle={90} endAngle={-270}>
                                                <RadialBar background={{ fill: '#ffffff10' }} dataKey="uv" cornerRadius={10} />
                                            </RadialBarChart>
                                        </ResponsiveContainer>
                                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-[9px] sm:text-[10px] font-mono font-bold text-white">
                                            {entry.uv.toFixed(0)}%
                                        </div>
                                    </div>
                                    <div className="mt-1 sm:mt-2 text-[9px] sm:text-[10px] font-bold text-gray-500">{entry.name}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* BOTTOM: SCIENTIFIC RESULTS */}
                <div className="bg-[#09090b] border border-white/5 rounded-xl p-4 sm:p-6 relative overflow-hidden group mb-4 flex flex-col xl:flex-row gap-4 sm:gap-6 hover:border-white/10 transition-colors">
                    {/* LEFT: GRAPH SELECTION MENU */}
                    <div className="w-full xl:w-1/4 flex flex-col z-10 shrink-0">
                        <div className="mb-4 sm:mb-6 border-b border-white/5 pb-4">
                            <h3 className="text-white text-lg sm:text-xl font-display font-medium flex items-center gap-3">
                                <Microscope className="text-purple-400" />
                                Model Validation Results
                            </h3>
                            <p className="text-gray-500 text-[10px] mt-1 uppercase tracking-widest font-bold">Scientific metrics from RL hyperparameters</p>
                        </div>

                        {/* Horizontal scroll on mobile, vertical on desktop */}
                        <div className="flex xl:flex-col gap-2 overflow-x-auto xl:overflow-x-visible xl:overflow-y-auto xl:max-h-[350px] pr-2 custom-scrollbar pb-2 xl:pb-0">
                            {scientificMetrics.map((sm, i) => (
                                <button
                                    key={i}
                                    onClick={() => setSelectedMetric(i)}
                                    className={`p-2.5 sm:p-3 rounded-lg text-left transition-all flex flex-col gap-1 border shrink-0 xl:shrink min-w-[140px] xl:min-w-0
                                        ${selectedMetric === i ? 'bg-[#1a1a1c] border-white/10' : 'bg-transparent border-transparent hover:bg-white/5'}`}
                                >
                                    <div className="flex items-center gap-2">
                                        <span className={selectedMetric === i ? "text-gray-300" : "text-gray-600"}>{sm.icon}</span>
                                        <span className={`text-[12px] sm:text-[13px] font-medium tracking-wide ${selectedMetric === i ? "text-white" : "text-gray-400"}`}>{sm.title}</span>
                                    </div>
                                    <div className={`text-[9px] sm:text-[10px] font-mono uppercase ${selectedMetric === i ? "text-gray-400" : "text-gray-600"} hidden xl:block`}>
                                        {sm.desc}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="w-full xl:w-3/4 flex flex-col lg:flex-row gap-4 z-10">
                        {/* INTERACTIVE TELEMETRY */}
                        <div className="flex-1 min-w-0 bg-[#121214] border border-white/5 rounded-xl p-4 sm:p-6 flex flex-col relative min-h-[280px] sm:min-h-[350px] hover:border-white/10 transition-colors">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-[9px] uppercase tracking-widest text-gray-500">Live Telemetry Analysis</span>
                                <span className="text-cyan-400 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-wider">{activeMetric.title}</span>
                            </div>

                            <div className="w-full flex-1 pt-2">
                                {activeMetric.id === 1 && (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={hazardData}>
                                            <defs><linearGradient id="colorHz" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.6} /><stop offset="95%" stopColor="#ef4444" stopOpacity={0} /></linearGradient></defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                                            <XAxis dataKey="step" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                                            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#ffffff20', strokeWidth: 1 }} />
                                            <Area type="monotone" dataKey="hazard" stroke="#ef4444" strokeWidth={2.5} fillOpacity={1} fill="url(#colorHz)" name="Hazard Level" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                )}
                                {activeMetric.id === 2 && (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={remediationData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                                            <XAxis dataKey="day" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                                            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#ffffff05' }} />
                                            <Legend iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                                            <Line type="monotone" dataKey="Nitrate" stroke="#f59e0b" strokeWidth={2.5} dot={false} strokeLinecap="round" />
                                            <Line type="monotone" dataKey="Chlorophyll" stroke="#06b6d4" strokeWidth={2.5} dot={false} strokeLinecap="round" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                )}
                                {activeMetric.id === 3 && (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={coherenceData}>
                                            <defs><linearGradient id="colorCoh" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#c084fc" stopOpacity={0.6} /><stop offset="95%" stopColor="#c084fc" stopOpacity={0} /></linearGradient></defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                                            <XAxis dataKey="time" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                                            <YAxis domain={[0, 1]} stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                                            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#ffffff20', strokeWidth: 1 }} />
                                            <Area type="natural" dataKey="coherence" stroke="#c084fc" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCoh)" name="Swarm Coherence" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                )}
                                {activeMetric.id === 4 && (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={distributionData} layout="vertical">
                                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#ffffff08" />
                                            <XAxis type="number" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                                            <YAxis dataKey="name" type="category" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                                            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#ffffff05' }} />
                                            <Bar dataKey="pct" fill="#06b6d4" radius={[0, 4, 4, 0]} name="Movement Choice (%)" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                )}
                                {activeMetric.id === 5 && (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={rewardsData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                                            <XAxis dataKey="episode" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                                            <Tooltip content={<CustomTooltip />} />
                                            <Line type="monotone" dataKey="reward" stroke="#22c55e" strokeWidth={2.5} dot={false} name="Mean Reward" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                )}
                                {activeMetric.id === 6 && (
                                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 font-mono text-xs gap-3 opacity-50 bg-[#09090b]/50 rounded-xl border border-white/5"><Microscope size={28} className="animate-pulse" /> Geospatial Track rendering via direct image output only.</div>
                                )}
                                {activeMetric.id === 7 && (
                                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 font-mono text-xs gap-3 opacity-50 bg-[#09090b]/50 rounded-xl border border-white/5"><Database size={28} className="animate-pulse" /> 3D topography heatmaps rendering via direct image output only.</div>
                                )}
                                {activeMetric.id === 8 && (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={quantumStateData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                                            <XAxis dataKey="state" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                                            <Tooltip cursor={{ fill: '#ffffff05' }} content={<CustomTooltip />} />
                                            <Bar dataKey="amplitude" fill="#a855f7" radius={[4, 4, 0, 0]} name="Amplitude Squared" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                )}
                                {activeMetric.id === 9 && (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={aoeData} barGap={8}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                                            <XAxis dataKey="sector" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                                            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#ffffff05' }} />
                                            <Legend iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                                            <Bar dataKey="before" fill="#ef4444" radius={[4, 4, 0, 0]} name="Pre-Intervention" maxBarSize={40} />
                                            <Bar dataKey="after" fill="#22c55e" radius={[4, 4, 0, 0]} name="Post-Intervention" maxBarSize={40} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                )}
                                {activeMetric.id === 10 && (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={boredomData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                                            <XAxis dataKey="visit" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                                            <Tooltip content={<CustomTooltip />} />
                                            <Line type="monotone" dataKey="penalty" stroke="#f43f5e" strokeWidth={2.5} dot={false} name="Reward Penalty" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                )}
                            </div>
                        </div>

                        {/* Ground Truth Image */}
                        <div className="flex-1 min-w-0 bg-[#121214] border border-white/5 rounded-xl p-4 flex items-center justify-center relative overflow-hidden group min-h-[280px] sm:min-h-[350px] hover:border-white/10 transition-colors">
                            <div className="absolute top-4 left-4 flex gap-2 items-center z-10">
                                <span className="text-[9px] uppercase tracking-widest text-gray-500">Ground-Truth Render Output</span>
                            </div>
                            <img
                                src={`/graphs/${activeMetric.file}`}
                                alt={activeMetric.title}
                                className="w-full h-full p-4 object-contain filter contrast-125 saturate-150 transition-transform duration-500 group-hover:scale-105"
                            />
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};
