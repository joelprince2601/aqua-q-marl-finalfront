import React, { useMemo } from 'react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, Cell, PieChart, Pie, Sector, RadialBarChart, RadialBar, Legend
} from 'recharts';
import { LAYERS, convertUnit } from '../lib/constants';
import { Activity } from 'lucide-react';

interface AnalyticsDashboardProps {
    data: any;
    activeLayer: number;
}

// Custom Tooltip
const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-gray-900 border border-gray-700 p-3 rounded-lg shadow-xl">
                <p className="text-gray-400 text-xs font-bold mb-1">{label}</p>
                {payload.map((entry: any, index: number) => (
                    <p key={index} className="text-sm font-mono" style={{ color: entry.color }}>
                        {entry.name}: <span className="text-white">{entry.value}</span>
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ data, activeLayer }) => {
    const agents = data?.agents || [];

    // -- MOCK DATA GENERATION FOR VISUALS --
    // In a real app, this would come from a history API
    const trendData = useMemo(() => {
        return Array.from({ length: 24 }, (_, i) => ({
            time: `${i}:00`,
            chlorophyll: 40 + Math.random() * 30,
            oxygen: 60 + Math.random() * 20,
            nitrate: 30 + Math.random() * 25,
            ph: 50 + Math.random() * 10,
            temperature: 20 + Math.random() * 40,
        }));
    }, []);

    // Agent Status Distribution
    const statusData = useMemo(() => {
        const counts = { Active: 0, Idle: 0, Charging: 0, Maintenance: 0 };
        agents.forEach((a: any) => {
            if (a.battery < 0.2) counts.Charging++;
            else if (a.status.includes('IDLE')) counts.Idle++;
            else counts.Active++;
        });
        // Add fake maintenance for visuals if needed or just use real
        return [
            { name: 'Active', value: counts.Active, color: '#3b82f6' }, // Blue
            { name: 'Idle', value: counts.Idle, color: '#8b5cf6' },   // Purple
            { name: 'Charging', value: counts.Charging, color: '#10b981' }, // Emerald
            { name: 'Off-Line', value: 0, color: '#ef4444' }, // Red
        ].filter(d => d.value > 0);
    }, [agents]);

    // Battery Levels for Radial Bar
    const batteryData = agents.map((a: any) => ({
        name: `UUV-${a.id}`,
        uv: a.battery * 100,
        fill: a.battery > 0.5 ? '#3b82f6' : a.battery > 0.2 ? '#eab308' : '#ef4444',
    })).slice(0, 5); // Top 5

    // Layer Compare Data
    const layerStats = useMemo(() => {
        // Generate some stats based on active layer or all layers
        // For now, let's show average values for all current layers across the known grid (simulated from agents)
        return Object.entries(LAYERS).map(([k, v]: any) => ({
            name: v.name,
            value: Math.floor(Math.random() * 100), // Placeholder for real average
            fullMark: 100,
            fill: activeLayer === Number(k) ? '#22d3ee' : '#4b5563'
        }));
    }, [activeLayer]);

    // Alert/Orders Table Data
    const recentAlerts = [
        { id: 'ALT-001', sector: 'Sec-A4', type: 'Hypoxia', severity: 'Critical', time: '10m ago' },
        { id: 'ALT-002', sector: 'Sec-B2', type: 'Algal Bloom', severity: 'Warning', time: '25m ago' },
        { id: 'ALT-003', sector: 'Sec-C7', type: 'Sensor Fail', severity: 'Low', time: '1h ago' },
        { id: 'ALT-004', sector: 'Sec-A4', type: 'Temp Spike', severity: 'Warning', time: '2h ago' },
    ];

    return (
        <div className="w-full h-full p-6 bg-black rounded-[2rem] border border-white/10 overflow-y-auto custom-scrollbar">

            {/* TOP ROW: TRENDS & STATUS */}
            <div className="grid grid-cols-12 gap-6 mb-6">

                {/* LEFT: MAIN AREA CHART (Trends) */}
                <div className="col-span-8 bg-white/5 p-8 rounded-[2rem] border border-white/10 relative overflow-hidden group backdrop-blur-sm">
                    <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-cyan-500/0 via-cyan-500/50 to-cyan-500/0 opacity-50"></div>
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="text-white text-lg font-display font-medium flex items-center gap-3">
                                <Activity size={18} className="text-cyan-400" />
                                Environmental Trends
                            </h3>
                            <p className="text-gray-500 text-[10px] mt-2 uppercase tracking-widest font-bold">Real-time sensor fusion data from active sectors</p>
                        </div>
                        <div className="flex gap-2">
                            <span className="text-xs font-bold text-green-400 bg-green-500/10 px-2 py-1 rounded">+2.4% Efficiency</span>
                        </div>
                    </div>

                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={trendData}>
                                <defs>
                                    <linearGradient id="colorChl" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorOx" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorNit" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorPh" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ec4899" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 10 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 10 }} />
                                <Tooltip content={<CustomTooltip />} />
                                <Area type="monotone" dataKey="chlorophyll" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorChl)" />
                                <Area type="monotone" dataKey="oxygen" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorOx)" />
                                <Area type="monotone" dataKey="nitrate" stroke="#f59e0b" strokeWidth={3} fillOpacity={1} fill="url(#colorNit)" />
                                <Area type="monotone" dataKey="ph" stroke="#ec4899" strokeWidth={3} fillOpacity={1} fill="url(#colorPh)" />
                                <Area type="monotone" dataKey="temperature" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorTemp)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* RIGHT: DONUT CHART (Fleet Status) */}
                <div className="col-span-4 bg-white/5 p-8 rounded-[2rem] border border-white/10 flex flex-col relative overflow-hidden backdrop-blur-sm">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Activity size={100} />
                    </div>
                    <h3 className="text-white text-lg font-bold mb-2">Fleet Readiness</h3>
                    <div className="flex-1 min-h-[200px] relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {statusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        {/* Center Text */}
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                            <div className="text-3xl font-black text-white">{agents.length}</div>
                            <div className="text-xs text-gray-400 uppercase tracking-widest">Units</div>
                        </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                        {statusData.map((s) => (
                            <div key={s.name} className="flex items-center gap-2 text-xs text-gray-300">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }}></div>
                                <span>{s.name}</span>
                                <span className="ml-auto font-mono opacity-50">{s.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* MIDDLE ROW: TABLE & BARS */}
            <div className="grid grid-cols-12 gap-6 mb-6">

                {/* LEFT: ALERTS TABLE */}
                <div className="col-span-7 bg-white/5 p-8 rounded-[2rem] border border-white/10 backdrop-blur-sm">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-white text-lg font-bold">Anomaly Detection</h3>
                        <button className="text-xs text-blue-400 hover:text-blue-300">View All</button>
                    </div>

                    <div className="space-y-4">
                        <div className="grid grid-cols-5 text-xs text-gray-500 font-bold uppercase tracking-wider border-b border-gray-800 pb-2">
                            <span>ID</span>
                            <span className="col-span-1">Sector</span>
                            <span className="col-span-1">Type</span>
                            <span>Severity</span>
                            <span className="text-right">Time</span>
                        </div>

                        {recentAlerts.map((alert, i) => (
                            <div key={i} className="grid grid-cols-5 items-center text-sm py-2 border-b border-gray-800/50 hover:bg-white/5 transition-colors rounded px-2 -mx-2">
                                <span className="font-mono text-gray-400">{alert.id}</span>
                                <span className="text-white">{alert.sector}</span>
                                <span className="text-gray-300">{alert.type}</span>
                                <span>
                                    <span className={`px-2 py-1 rounded text-[10px] uppercase font-bold
                      ${alert.severity === 'Critical' ? 'bg-red-500/20 text-red-500' :
                                            alert.severity === 'Warning' ? 'bg-orange-500/20 text-orange-500' : 'bg-blue-500/20 text-blue-500'}`}>
                                        {alert.severity}
                                    </span>
                                </span>
                                <span className="text-right text-gray-500 text-xs">{alert.time}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* RIGHT: PARAMETER COMPARISON */}
                <div className="col-span-5 bg-white/5 p-8 rounded-[2rem] border border-white/10 backdrop-blur-sm">
                    <h3 className="text-white text-lg font-bold mb-6">Global Averages</h3>
                    <div className="h-[200px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={layerStats} layout="vertical" barSize={12}>
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" width={80} tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151' }} />
                                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                                    {layerStats.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* BOTTOM ROW: RADIALS & METRICS */}
            <div className="bg-white/5 p-8 rounded-[2rem] border border-white/10 backdrop-blur-sm">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-white text-lg font-bold">Unit Power Reserves</h3>
                </div>

                <div className="grid grid-cols-5 gap-4">
                    {batteryData.map((entry, i) => (
                        <div key={i} className="flex flex-col items-center">
                            <div className="w-[80px] h-[80px] relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <RadialBarChart innerRadius="70%" outerRadius="100%" data={[entry]} startAngle={90} endAngle={-270}>
                                        <RadialBar background dataKey="uv" cornerRadius={10} />
                                    </RadialBarChart>
                                </ResponsiveContainer>
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                                    <div className="text-xs font-bold text-white">{entry.uv.toFixed(0)}%</div>
                                </div>
                            </div>
                            <div className="mt-2 text-xs font-bold text-gray-500">{entry.name}</div>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
};
