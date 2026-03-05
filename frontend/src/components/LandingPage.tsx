import { ArrowRight, ChevronDown, Circle, Activity, Cpu, Radio, Zap, Globe } from 'lucide-react';

interface LandingPageProps {
    onEnter: () => void;
}

export function LandingPage({ onEnter }: LandingPageProps) {
    return (
        <div className="w-full bg-black text-white overflow-x-hidden font-sans selection:bg-cyan-500/30">

            {/* HEADER / HERO SECTION */}
            <div className="relative h-screen w-full flex flex-col justify-between p-8 md:p-12 overflow-hidden">
                {/* Background Image */}
                <div className="absolute inset-0 z-0">
                    <img
                        src="/assets/auv_hero.png"
                        alt="Autonomous Underwater Vehicle"
                        className="w-full h-full object-cover opacity-50"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
                    <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-transparent"></div>
                </div>

                {/* Top Bar */}
                <div className="relative z-10 flex justify-between items-center w-full max-w-7xl mx-auto border-b border-white/10 pb-6">
                    <div className="text-sm md:text-base font-bold tracking-widest uppercase font-display flex items-center gap-3">
                        <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                        AquaQ MARL Protocol
                    </div>
                    <button
                        onClick={onEnter}
                        className="group flex items-center gap-2 px-6 py-2 rounded-full border border-cyan-500/30 bg-cyan-950/30 backdrop-blur-md hover:bg-cyan-500 hover:text-black transition-all duration-300 font-medium text-sm tracking-wide"
                    >
                        Access Digital Twin
                        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>

                {/* Hero Text */}
                <div className="relative z-10 max-w-7xl mx-auto w-full mt-auto mb-20">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur text-xs font-mono text-cyan-400 mb-6">
                        <Cpu size={12} />
                        QUANTUM-INSPIRED INTELLIGENCE
                    </div>
                    <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-light tracking-tight leading-[0.9] text-white/90">
                        Autonomous Swarm <br />
                        <span className="text-cyan-400 font-medium">Ecosystem Monitoring</span>
                    </h1>
                    <p className="mt-8 text-lg text-gray-400 max-w-2xl leading-relaxed">
                        Overcoming the limits of static buoys and satellites. Deploying quantum-coordinated MARL agents to detect dynamic ocean hazards in the Bay of Bengal.
                    </p>
                </div>

                {/* Scroll Indicator */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-bounce flex flex-col items-center gap-2 opacity-50">
                    <span className="text-[10px] uppercase tracking-[0.2em]">System Architecture</span>
                    <ChevronDown className="text-white" />
                </div>
            </div>

            {/* MISSION STATEMENT SECTION */}
            <div className="bg-black py-24 px-8 md:px-12 border-t border-white/5 relative">
                <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-cyan-900/5 to-transparent pointer-events-none"></div>

                <div className="max-w-7xl mx-auto flex flex-col gap-24">

                    {/* Section 1: The Problem (Hypoxia) */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                        <div className="space-y-10">
                            <h2 className="font-display text-4xl md:text-5xl leading-tight text-white">
                                The Problem: <span className="text-gray-500">Static Tools vs. Dynamic Threats</span>
                            </h2>
                            <div className="space-y-6 text-gray-400 text-lg leading-relaxed text-justify font-light">
                                <p>
                                    Current monitoring relying on satellite imagery struggles with cloud cover, while static buoys fail to track migrating hazards like <strong className="text-white">Hypoxia (Dead Zones)</strong> and <strong className="text-white">Algal Blooms</strong>.
                                </p>
                                <p>
                                    AquaQ introduces a paradigm shift: a swarm of decentralized UUVs powered by <strong className="text-cyan-400">Quantum-Inspired MARL</strong>. By simulating quantum entanglement, our agents coordinate without heavy bandwidth, adapting instantly to non-stationary fluid dynamics.
                                </p>
                            </div>

                            <div className="flex flex-col gap-4 text-sm font-mono text-gray-500 pt-8 border-t border-white/10">
                                <div className="flex items-center gap-4">
                                    <span className="text-cyan-400">01</span>
                                    <span>Superposition Search Logic</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="text-cyan-400">02</span>
                                    <span>Entanglement-Based Coordination</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="text-cyan-400">03</span>
                                    <span>Digital Twin Validation (OceanMonitorEnv)</span>
                                </div>
                            </div>
                        </div>

                        <div className="relative aspect-video overflow-hidden rounded-xl border border-white/10 bg-gray-900 group shadow-2xl shadow-cyan-900/10">
                            <img
                                src="/assets/hypoxia_viz.png"
                                alt="Hypoxia Dead Zone Visualization"
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-80 group-hover:opacity-100"
                            />
                            <div className="absolute bottom-0 left-0 w-full bg-black/80 backdrop-blur-sm p-4 border-t border-white/10">
                                <div className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest mb-1">Phenomenon Analysis</div>
                                <div className="text-sm font-bold text-white">Vertical Stratification of Oxygen Levels</div>
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Bay of Bengal Focus */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                        <div className="relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-gray-900 group shadow-2xl shadow-cyan-900/10 order-2 lg:order-1">
                            <img
                                src="/assets/bob_map.png"
                                alt="Bay of Bengal Satellite Analysis"
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-80 group-hover:opacity-100"
                            />
                            {/* Animated HUD Overlay */}
                            <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between">
                                <div className="flex justify-between items-start">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-black/60 backdrop-blur border border-cyan-500/30 text-[10px] font-mono text-cyan-400">
                                        <Globe size={10} /> TARGET_ZONE: BoB
                                    </div>
                                    <div className="text-right">
                                        <div className="text-4xl font-display text-white/50">80°E</div>
                                        <div className="text-[10px] uppercase tracking-wider text-gray-500">Longitude</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-10 order-1 lg:order-2">
                            <h2 className="font-display text-4xl md:text-5xl leading-tight text-white">
                                Region of Interest: <br /><span className="text-cyan-400">The Bay of Bengal.</span>
                            </h2>
                            <div className="space-y-6 text-gray-400 text-lg leading-relaxed text-justify font-light">
                                <p>
                                    Targeting specific coordinates <strong className="text-white">Lat: 5°N–22°N, Lon: 80°E–95°E</strong>. The Bay of Bengal is a critical hotspot for agricultural runoff leading to severe eutrophication events.
                                </p>
                                <p>
                                    Our system extracts real-time data from the <strong className="text-white">Copernicus Marine Service</strong>, processing variables like Chlorophyll-a and Sea Surface Temperature to train our agents in a highly realistic "Digital Twin" environment.
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mt-8">
                                <div className="bg-[#0f0f0f] border border-white/10 p-4 rounded-lg">
                                    <div className="text-xs text-gray-500 mb-1">Data Source</div>
                                    <div className="font-bold text-white">Copernicus Marine</div>
                                </div>
                                <div className="bg-[#0f0f0f] border border-white/10 p-4 rounded-lg">
                                    <div className="text-xs text-gray-500 mb-1">Key Dynamic</div>
                                    <div className="font-bold text-white">Monsoon Mixing</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section 3: Architecture Diagram */}
                    <div className="w-full bg-[#0a0a0a] rounded-3xl border border-white/10 p-8 md:p-12 relative overflow-hidden group">
                        <div className="absolute inset-0 bg-[url('/assets/swarm_diag.png')] bg-cover bg-center opacity-20 group-hover:opacity-30 transition-opacity duration-700 mix-blend-screen"></div>
                        <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto space-y-8">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-500/50 text-cyan-400 text-xs font-bold tracking-widest uppercase">
                                <Zap size={12} fill="currentColor" /> System Architecture
                            </div>
                            <h2 className="font-display text-4xl md:text-6xl text-white">
                                Distributed Quantum Intelligence
                            </h2>
                            <p className="text-gray-400 text-lg md:text-xl max-w-2xl">
                                Unlike traditional hierarchical control, our agents share a decentralized "Quantum Brain". Information about high-reward zones (pollution hotspots) is shared instantly via simulated entanglement mechanics, reducing latency and maximizing swarm coverage.
                            </p>
                        </div>
                    </div>

                    {/* NEW: TECHNICAL PIPELINE & STACK */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 border-t border-white/5 pt-20">

                        {/* Workflow Steps */}
                        <div className="space-y-8">
                            <h3 className="font-display text-3xl text-white">Methodology Pipeline</h3>
                            <div className="space-y-0 relative">
                                <div className="absolute left-[19px] top-2 bottom-4 w-0.5 bg-gray-800"></div>

                                {[
                                    { title: "Data Extraction", text: "Harvesting real-time ocean parameters (O2, NO3, pH) from Copernicus Marine Service API.", color: "text-cyan-400" },
                                    { title: "Smart Preprocessing", text: "Applying Log Scaling and Normalization to ensure faint pollution traces are detectable.", color: "text-blue-400" },
                                    { title: "Quantum Initialization", text: "Initializing Q-bits and Superposition states to expand search space coverage.", color: "text-purple-400" },
                                    { title: "Digital Twin Sim", text: "Training PPO agents in 'OceanMonitorEnv' with physics-based reward functions.", color: "text-pink-400" },
                                    { title: "Validation", text: "Testing on unseen temporal data (Jan 2023) achieving 78% prediction accuracy.", color: "text-green-400" }
                                ].map((step, i) => (
                                    <div key={i} className="relative flex gap-6 pb-8 last:pb-0 group">
                                        <div className={`relative z-10 w-10 h-10 rounded-full border-4 border-black bg-gray-900 flex items-center justify-center font-bold text-xs ${step.color} shadow-xl group-hover:scale-110 transition-transform`}>
                                            {i + 1}
                                        </div>
                                        <div>
                                            <h4 className={`text-lg font-bold ${step.color}`}>{step.title}</h4>
                                            <p className="text-sm text-gray-400 mt-1 max-w-md">{step.text}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Tech Stack Grid */}
                        <div className="space-y-8">
                            <h3 className="font-display text-3xl text-white">Core Technologies</h3>
                            <div className="grid grid-cols-2 gap-4">
                                {[
                                    { name: "Stable-Baselines3", cat: "RL Framework" },
                                    { name: "Gymnasium", cat: "Simulation Env" },
                                    { name: "Copernicus API", cat: "Data Source" },
                                    { name: "Xarray & NetCDF4", cat: "Data Processing" },
                                    { name: "FastAPI", cat: "Backend Server" },
                                    { name: "React + Recharts", cat: "Visualization" },
                                    { name: "PyTorch", cat: "Deep Learning" },
                                    { name: "SciPy", cat: "Optimization" }
                                ].map((tech, i) => (
                                    <div key={i} className="bg-white/5 border border-white/5 p-4 rounded-xl flex flex-col hover:bg-white/10 transition-colors">
                                        <span className="text-xs text-gray-500 uppercase tracking-wider mb-1">{tech.cat}</span>
                                        <span className="font-bold text-white text-lg">{tech.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>

                </div>
            </div>
            {/* STATS / DATA FOCUS SECTION */}
            <div className="bg-[#050505] text-white py-32 px-8 md:px-12 relative overflow-hidden border-t border-white/5">
                <div className="max-w-7xl mx-auto">

                    <div className="mb-20">
                        <h2 className="font-display text-6xl md:text-8xl leading-[0.9] tracking-tight mb-6">
                            5 Key <br />
                            <span className="text-cyan-800">Parameters.</span>
                        </h2>
                        <p className="text-xl text-gray-400 max-w-xl">
                            We extract and model real-time Copernicus Marine Service data to detect high-impact anomalies.
                        </p>
                    </div>

                    {/* Data Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10 border border-white/10">

                        <div className="bg-[#0a0a0a] p-8 group hover:bg-[#0f0f0f] transition-colors relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Activity size={100} />
                            </div>
                            <div className="text-xs font-bold tracking-widest text-cyan-600 uppercase mb-4">Hazard: Eutrophication</div>
                            <div className="text-3xl font-display text-white mb-2">Nitrates & Chlorophyll</div>
                            <p className="text-sm text-gray-500">
                                Tracking nutrient overload and phytoplankton density to predict harmful blooms.
                            </p>
                        </div>

                        <div className="bg-[#0a0a0a] p-8 group hover:bg-[#0f0f0f] transition-colors relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Zap size={100} />
                            </div>
                            <div className="text-xs font-bold tracking-widest text-cyan-600 uppercase mb-4">Hazard: Dead Zones</div>
                            <div className="text-3xl font-display text-white mb-2">Dissolved Oxygen</div>
                            <p className="text-sm text-gray-500">
                                Identifying hypoxic regions where marine life cannot survive due to oxygen depletion.
                            </p>
                        </div>

                        <div className="bg-[#0a0a0a] p-8 group hover:bg-[#0f0f0f] transition-colors relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Radio size={100} />
                            </div>
                            <div className="text-xs font-bold tracking-widest text-cyan-600 uppercase mb-4">Hazard: Acidification</div>
                            <div className="text-3xl font-display text-white mb-2">Ocean pH</div>
                            <p className="text-sm text-gray-500">
                                Monitoring pH levels to assess the impact of carbon absorption on marine ecosystems.
                            </p>
                        </div>

                    </div>
                </div>
            </div>

            {/* TARGET AUDIENCE NAV */}
            <div className="bg-black py-24 px-8 md:px-12 border-t border-white/5">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-16">
                    <div className="w-full md:w-1/3">
                        <div className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-4">
                            Stakeholders
                        </div>
                        <h3 className="font-display text-5xl text-white">Impact Areas</h3>
                    </div>

                    <div className="w-full md:w-2/3 flex flex-col gap-6">
                        <div className="group flex items-center justify-between text-2xl md:text-3xl font-display text-gray-600 hover:text-white hover:pl-4 transition-all duration-300 cursor-pointer border-b border-white/5 pb-6">
                            <span>Marine Robotics Researchers</span>
                            <Globe size={24} className="opacity-0 group-hover:opacity-100 text-cyan-400 transition-opacity" />
                        </div>
                        <div className="group flex items-center justify-between text-2xl md:text-3xl font-display text-gray-600 hover:text-white hover:pl-4 transition-all duration-300 cursor-pointer border-b border-white/5 pb-6">
                            <span>Oceanographers & Data Scientists</span>
                            <Activity size={24} className="opacity-0 group-hover:opacity-100 text-cyan-400 transition-opacity" />
                        </div>
                        <div className="group flex items-center justify-between text-2xl md:text-3xl font-display text-gray-600 hover:text-white hover:pl-4 transition-all duration-300 cursor-pointer border-b border-white/5 pb-6">
                            <span>Environmental Policy Bodies</span>
                            <Activity size={24} className="opacity-0 group-hover:opacity-100 text-cyan-400 transition-opacity" />
                        </div>
                    </div>
                </div>
            </div>

            {/* FINAL CTA */}
            <div className="h-[50vh] flex flex-col items-center justify-center bg-[#020202] p-8 text-center border-t border-white/5 relative overflow-hidden">
                {/* Abstract background elements */}
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-500/20 blur-[100px] rounded-full"></div>
                </div>

                <h2 className="font-display text-4xl md:text-6xl mb-8 relative z-10">Initialize Simulation</h2>
                <button
                    onClick={onEnter}
                    className="group relative px-12 py-4 bg-white text-black text-lg font-bold rounded-full overflow-hidden hover:scale-105 transition-transform shadow-[0_0_40px_rgba(255,255,255,0.3)]"
                >
                    <span className="relative z-10 flex items-center gap-3">
                        Launch Mission Control <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                    </span>
                    <div className="absolute inset-0 bg-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>
            </div>

        </div>
    );
}
