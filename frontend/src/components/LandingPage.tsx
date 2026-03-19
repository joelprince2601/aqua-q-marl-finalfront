import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Activity, Cpu, Radio, Zap, Globe, Waves, Thermometer, FlaskConical, Droplets, ArrowUpRight, Github } from 'lucide-react';

interface LandingPageProps {
    onEnter: () => void;
}

function useInView(threshold = 0.15) {
    const ref = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
            { threshold }
        );
        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, [threshold]);

    return { ref, isVisible };
}

export function LandingPage({ onEnter }: LandingPageProps) {
    const problem = useInView();
    const region = useInView();
    const arch = useInView();
    const pipeline = useInView();
    const params = useInView();
    const stakeholders = useInView();
    const cta = useInView();

    return (
        <div className="w-full bg-black text-white overflow-x-hidden font-sans">

            {/* HEADER / HERO SECTION */}
            <div className="relative h-screen w-full flex flex-col justify-between p-6 sm:p-8 md:p-12 overflow-hidden">
                {/* Background Image */}
                <div className="absolute inset-0 z-0">
                    <img
                        src="/assets/auv_hero.png"
                        alt="Autonomous Underwater Vehicle"
                        className="w-full h-full object-cover opacity-40"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
                    <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-transparent"></div>
                </div>

                {/* Top Bar */}
                <div className="relative z-10 flex justify-between items-center w-full max-w-7xl mx-auto border-b border-white/10 pb-6">
                    <div className="text-sm md:text-base font-bold tracking-widest uppercase font-display flex items-center gap-3">
                        <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,211,238,0.6)]"></div>
                        AquaQ MARL Protocol
                    </div>
                    <nav className="hidden md:flex items-center gap-8 text-xs font-medium tracking-wide text-gray-400">
                        <a href="#problem" className="hover:text-white transition-colors">Mission</a>
                        <a href="#parameters" className="hover:text-white transition-colors">Parameters</a>
                        <a href="#pipeline" className="hover:text-white transition-colors">Pipeline</a>
                        <button
                            onClick={onEnter}
                            className="group flex items-center gap-2 px-6 py-2.5 rounded-full border border-cyan-500/30 bg-cyan-950/30 backdrop-blur-md hover:bg-cyan-500 hover:text-black transition-all duration-300 font-bold text-white hover:text-black"
                        >
                            Access Digital Twin
                            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </nav>
                    <button
                        onClick={onEnter}
                        className="md:hidden group flex items-center gap-2 px-5 py-2 rounded-full border border-cyan-500/30 bg-cyan-950/30 backdrop-blur-md text-sm font-bold"
                    >
                        Launch <ArrowRight size={14} />
                    </button>
                </div>

                {/* Hero Text */}
                <div className="relative z-10 max-w-7xl mx-auto w-full mt-auto mb-16 sm:mb-20">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur text-xs font-mono text-cyan-400 mb-6">
                        <Cpu size={12} />
                        QUANTUM-INSPIRED INTELLIGENCE
                    </div>
                    <h1 className="font-display text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-light tracking-tight leading-[0.9] text-white/90">
                        Autonomous Swarm <br />
                        <span className="text-cyan-400 font-medium">Ecosystem Monitoring</span>
                    </h1>
                    <p className="mt-6 sm:mt-8 text-base sm:text-lg text-gray-400 max-w-2xl leading-relaxed">
                        Overcoming the limits of static buoys and satellites. Deploying quantum-coordinated MARL agents to detect dynamic ocean hazards in the Bay of Bengal.
                    </p>

                    {/* Quick stat pills */}
                    <div className="mt-8 flex flex-wrap gap-3">
                        {[
                            { label: "Agents", value: "12 UUVs" },
                            { label: "Accuracy", value: "78%" },
                            { label: "Grid", value: "50x50" },
                            { label: "Parameters", value: "5" },
                        ].map((s, i) => (
                            <div key={i} className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm text-xs">
                                <span className="text-gray-500 uppercase tracking-wider">{s.label}</span>
                                <span className="text-white font-bold font-mono">{s.value}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Scroll Indicator */}
                <a href="#problem" className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-10 animate-bounce flex flex-col items-center gap-2 opacity-50 hover:opacity-80 transition-opacity cursor-pointer">
                    <span className="text-[10px] uppercase tracking-[0.2em]">System Architecture</span>
                    <ChevronDown className="text-white" size={20} />
                </a>
            </div>

            {/* MISSION STATEMENT SECTION */}
            <div id="problem" className="bg-black py-20 sm:py-24 px-6 sm:px-8 md:px-12 border-t border-white/5 relative">
                <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-cyan-900/5 to-transparent pointer-events-none"></div>

                <div className="max-w-7xl mx-auto flex flex-col gap-20 sm:gap-24">

                    {/* Section 1: The Problem (Hypoxia) */}
                    <div
                        ref={problem.ref}
                        className={`grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center transition-all duration-700 ${problem.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
                    >
                        <div className="space-y-8 sm:space-y-10">
                            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl leading-tight text-white">
                                The Problem: <span className="text-gray-500">Static Tools vs. Dynamic Threats</span>
                            </h2>
                            <div className="space-y-5 sm:space-y-6 text-gray-400 text-base sm:text-lg leading-relaxed text-justify font-light">
                                <p>
                                    Current monitoring relying on satellite imagery struggles with cloud cover, while static buoys fail to track migrating hazards like <strong className="text-white">Hypoxia (Dead Zones)</strong> and <strong className="text-white">Algal Blooms</strong>.
                                </p>
                                <p>
                                    AquaQ introduces a paradigm shift: a swarm of decentralized UUVs powered by <strong className="text-cyan-400">Quantum-Inspired MARL</strong>. By simulating quantum entanglement, our agents coordinate without heavy bandwidth, adapting instantly to non-stationary fluid dynamics.
                                </p>
                            </div>

                            <div className="flex flex-col gap-4 text-sm font-mono text-gray-500 pt-6 sm:pt-8 border-t border-white/10">
                                {[
                                    "Superposition Search Logic",
                                    "Entanglement-Based Coordination",
                                    "Digital Twin Validation (OceanMonitorEnv)"
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center gap-4 group hover:text-gray-300 transition-colors">
                                        <span className="text-cyan-400 font-bold">{String(i + 1).padStart(2, '0')}</span>
                                        <span className="group-hover:translate-x-1 transition-transform">{item}</span>
                                    </div>
                                ))}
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
                    <div
                        ref={region.ref}
                        className={`grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center transition-all duration-700 delay-100 ${region.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
                    >
                        <div className="relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-gray-900 group shadow-2xl shadow-cyan-900/10 order-2 lg:order-1">
                            <img
                                src="/assets/bob_map.png"
                                alt="Bay of Bengal Satellite Analysis"
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-80 group-hover:opacity-100"
                            />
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

                        <div className="space-y-8 sm:space-y-10 order-1 lg:order-2">
                            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl leading-tight text-white">
                                Region of Interest: <br /><span className="text-cyan-400">The Bay of Bengal.</span>
                            </h2>
                            <div className="space-y-5 sm:space-y-6 text-gray-400 text-base sm:text-lg leading-relaxed text-justify font-light">
                                <p>
                                    Targeting specific coordinates <strong className="text-white">Lat: 5°N-22°N, Lon: 80°E-95°E</strong>. The Bay of Bengal is a critical hotspot for agricultural runoff leading to severe eutrophication events.
                                </p>
                                <p>
                                    Our system extracts real-time data from the <strong className="text-white">Copernicus Marine Service</strong>, processing variables like Chlorophyll-a and Sea Surface Temperature to train our agents in a highly realistic "Digital Twin" environment.
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mt-6 sm:mt-8">
                                <div className="bg-[#0f0f0f] border border-white/10 p-4 rounded-lg hover:border-cyan-500/20 transition-colors">
                                    <div className="text-xs text-gray-500 mb-1">Data Source</div>
                                    <div className="font-bold text-white">Copernicus Marine</div>
                                </div>
                                <div className="bg-[#0f0f0f] border border-white/10 p-4 rounded-lg hover:border-cyan-500/20 transition-colors">
                                    <div className="text-xs text-gray-500 mb-1">Key Dynamic</div>
                                    <div className="font-bold text-white">Monsoon Mixing</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section 3: Architecture Diagram */}
                    <div
                        ref={arch.ref}
                        className={`w-full bg-[#0a0a0a] rounded-2xl sm:rounded-3xl border border-white/10 p-6 sm:p-8 md:p-12 relative overflow-hidden group transition-all duration-700 ${arch.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
                    >
                        <div className="absolute inset-0 bg-[url('/assets/swarm_diag.png')] bg-cover bg-center opacity-20 group-hover:opacity-30 transition-opacity duration-700 mix-blend-screen"></div>
                        <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto space-y-6 sm:space-y-8">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/50 text-cyan-400 text-xs font-bold tracking-widest uppercase">
                                <Zap size={12} fill="currentColor" /> System Architecture
                            </div>
                            <h2 className="font-display text-3xl sm:text-4xl md:text-6xl text-white">
                                Distributed Quantum Intelligence
                            </h2>
                            <p className="text-gray-400 text-base sm:text-lg md:text-xl max-w-2xl">
                                Unlike traditional hierarchical control, our agents share a decentralized "Quantum Brain". Information about high-reward zones (pollution hotspots) is shared instantly via simulated entanglement mechanics, reducing latency and maximizing swarm coverage.
                            </p>
                        </div>
                    </div>

                    {/* TECHNICAL PIPELINE & STACK */}
                    <div
                        id="pipeline"
                        ref={pipeline.ref}
                        className={`grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 border-t border-white/5 pt-16 sm:pt-20 transition-all duration-700 ${pipeline.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
                    >
                        {/* Workflow Steps */}
                        <div className="space-y-8">
                            <h3 className="font-display text-2xl sm:text-3xl text-white">Methodology Pipeline</h3>
                            <div className="space-y-0 relative">
                                <div className="absolute left-[19px] top-2 bottom-4 w-0.5 bg-gray-800"></div>

                                {[
                                    { title: "Data Extraction", text: "Harvesting real-time ocean parameters (O2, NO3, pH) from Copernicus Marine Service API.", color: "text-cyan-400" },
                                    { title: "Smart Preprocessing", text: "Applying Log Scaling and Normalization to ensure faint pollution traces are detectable.", color: "text-blue-400" },
                                    { title: "Quantum Initialization", text: "Initializing Q-bits and Superposition states to expand search space coverage.", color: "text-purple-400" },
                                    { title: "Digital Twin Sim", text: "Training PPO agents in 'OceanMonitorEnv' with physics-based reward functions.", color: "text-pink-400" },
                                    { title: "Validation", text: "Testing on unseen temporal data (Jan 2023) achieving 78% prediction accuracy.", color: "text-green-400" }
                                ].map((step, i) => (
                                    <div key={i} className="relative flex gap-5 sm:gap-6 pb-8 last:pb-0 group">
                                        <div className={`relative z-10 w-10 h-10 rounded-full border-4 border-black bg-gray-900 flex items-center justify-center font-bold text-xs ${step.color} shadow-xl group-hover:scale-110 transition-transform`}>
                                            {i + 1}
                                        </div>
                                        <div>
                                            <h4 className={`text-base sm:text-lg font-bold ${step.color}`}>{step.title}</h4>
                                            <p className="text-sm text-gray-400 mt-1 max-w-md">{step.text}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Tech Stack Grid */}
                        <div className="space-y-8">
                            <h3 className="font-display text-2xl sm:text-3xl text-white">Core Technologies</h3>
                            <div className="grid grid-cols-2 gap-3 sm:gap-4">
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
                                    <div key={i} className="bg-white/5 border border-white/5 p-4 rounded-xl flex flex-col hover:bg-white/10 hover:border-white/10 transition-all group">
                                        <span className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wider mb-1">{tech.cat}</span>
                                        <span className="font-bold text-white text-base sm:text-lg group-hover:text-cyan-400 transition-colors">{tech.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 5 KEY PARAMETERS SECTION */}
            <div
                id="parameters"
                ref={params.ref}
                className={`bg-[#050505] text-white py-24 sm:py-32 px-6 sm:px-8 md:px-12 relative overflow-hidden border-t border-white/5 transition-all duration-700 ${params.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
            >
                <div className="max-w-7xl mx-auto">
                    <div className="mb-16 sm:mb-20">
                        <h2 className="font-display text-5xl sm:text-6xl md:text-8xl leading-[0.9] tracking-tight mb-6">
                            5 Key <br />
                            <span className="text-cyan-800">Parameters.</span>
                        </h2>
                        <p className="text-lg sm:text-xl text-gray-400 max-w-xl">
                            We extract and model real-time Copernicus Marine Service data to detect high-impact anomalies.
                        </p>
                    </div>

                    {/* Data Cards Grid - all 5 parameters */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10 border border-white/10 rounded-xl overflow-hidden">

                        <div className="bg-[#0a0a0a] p-6 sm:p-8 group hover:bg-[#0f0f0f] transition-colors relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Waves size={80} />
                            </div>
                            <div className="relative z-10">
                                <div className="text-[10px] sm:text-xs font-bold tracking-widest text-green-500 uppercase mb-4">Parameter 01</div>
                                <div className="text-2xl sm:text-3xl font-display text-white mb-2">Chlorophyll-a</div>
                                <p className="text-sm text-gray-500 mb-4">
                                    Phytoplankton density indicator. Detects algal bloom formation and eutrophication events across the monitoring zone.
                                </p>
                                <div className="flex items-center gap-2 text-xs text-gray-600">
                                    <span className="px-2 py-0.5 rounded bg-green-500/10 text-green-400 font-mono">0.00 - 1.00 Index</span>
                                    <span className="px-2 py-0.5 rounded bg-white/5 font-mono">Viridis</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-[#0a0a0a] p-6 sm:p-8 group hover:bg-[#0f0f0f] transition-colors relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Droplets size={80} />
                            </div>
                            <div className="relative z-10">
                                <div className="text-[10px] sm:text-xs font-bold tracking-widest text-blue-500 uppercase mb-4">Parameter 02</div>
                                <div className="text-2xl sm:text-3xl font-display text-white mb-2">Dissolved Oxygen</div>
                                <p className="text-sm text-gray-500 mb-4">
                                    Identifying hypoxic regions where marine life cannot survive due to oxygen depletion. Critical dead zone indicator.
                                </p>
                                <div className="flex items-center gap-2 text-xs text-gray-600">
                                    <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 font-mono">3.0 - 7.0 ml/L</span>
                                    <span className="px-2 py-0.5 rounded bg-white/5 font-mono">Plasma</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-[#0a0a0a] p-6 sm:p-8 group hover:bg-[#0f0f0f] transition-colors relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <FlaskConical size={80} />
                            </div>
                            <div className="relative z-10">
                                <div className="text-[10px] sm:text-xs font-bold tracking-widest text-yellow-500 uppercase mb-4">Parameter 03</div>
                                <div className="text-2xl sm:text-3xl font-display text-white mb-2">Nitrate Nutrients</div>
                                <p className="text-sm text-gray-500 mb-4">
                                    Tracking nutrient overload from agricultural runoff. Primary driver of eutrophication cascades in coastal waters.
                                </p>
                                <div className="flex items-center gap-2 text-xs text-gray-600">
                                    <span className="px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-400 font-mono">0.0 - 5.0 µM</span>
                                    <span className="px-2 py-0.5 rounded bg-white/5 font-mono">Cividis</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-[#0a0a0a] p-6 sm:p-8 group hover:bg-[#0f0f0f] transition-colors relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Radio size={80} />
                            </div>
                            <div className="relative z-10">
                                <div className="text-[10px] sm:text-xs font-bold tracking-widest text-pink-500 uppercase mb-4">Parameter 04</div>
                                <div className="text-2xl sm:text-3xl font-display text-white mb-2">Ocean pH</div>
                                <p className="text-sm text-gray-500 mb-4">
                                    Monitoring acidification levels to assess the impact of carbon absorption on marine ecosystems and coral health.
                                </p>
                                <div className="flex items-center gap-2 text-xs text-gray-600">
                                    <span className="px-2 py-0.5 rounded bg-pink-500/10 text-pink-400 font-mono">8.00 - 8.25 pH</span>
                                    <span className="px-2 py-0.5 rounded bg-white/5 font-mono">Twilight</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-[#0a0a0a] p-6 sm:p-8 group hover:bg-[#0f0f0f] transition-colors relative overflow-hidden sm:col-span-2 lg:col-span-1">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Thermometer size={80} />
                            </div>
                            <div className="relative z-10">
                                <div className="text-[10px] sm:text-xs font-bold tracking-widest text-orange-500 uppercase mb-4">Parameter 05</div>
                                <div className="text-2xl sm:text-3xl font-display text-white mb-2">Sea Surface Temp</div>
                                <p className="text-sm text-gray-500 mb-4">
                                    Tracking thermal anomalies and marine heatwaves that disrupt ocean stratification and accelerate hypoxia formation.
                                </p>
                                <div className="flex items-center gap-2 text-xs text-gray-600">
                                    <span className="px-2 py-0.5 rounded bg-orange-500/10 text-orange-400 font-mono">26.0 - 31.0 °C</span>
                                    <span className="px-2 py-0.5 rounded bg-white/5 font-mono">Inferno</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* TARGET AUDIENCE / STAKEHOLDERS */}
            <div
                ref={stakeholders.ref}
                className={`bg-black py-20 sm:py-24 px-6 sm:px-8 md:px-12 border-t border-white/5 transition-all duration-700 ${stakeholders.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
            >
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-12 md:gap-16">
                    <div className="w-full md:w-1/3">
                        <div className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-4">
                            Stakeholders
                        </div>
                        <h3 className="font-display text-4xl sm:text-5xl text-white">Impact Areas</h3>
                    </div>

                    <div className="w-full md:w-2/3 flex flex-col gap-4 sm:gap-6">
                        {[
                            { label: "Marine Robotics Researchers", icon: <Globe size={22} /> },
                            { label: "Oceanographers & Data Scientists", icon: <Activity size={22} /> },
                            { label: "Environmental Policy Bodies", icon: <Activity size={22} /> },
                            { label: "Fisheries & Aquaculture Authorities", icon: <Waves size={22} /> },
                        ].map((item, i) => (
                            <div key={i} className="group flex items-center justify-between text-xl sm:text-2xl md:text-3xl font-display text-gray-600 hover:text-white hover:pl-4 transition-all duration-300 cursor-pointer border-b border-white/5 pb-5 sm:pb-6">
                                <span>{item.label}</span>
                                <span className="opacity-0 group-hover:opacity-100 text-cyan-400 transition-opacity">{item.icon}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* FINAL CTA */}
            <div
                ref={cta.ref}
                className={`h-[50vh] min-h-[400px] flex flex-col items-center justify-center bg-[#020202] p-6 sm:p-8 text-center border-t border-white/5 relative overflow-hidden transition-all duration-700 ${cta.isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
            >
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] sm:w-[500px] h-[400px] sm:h-[500px] bg-cyan-500/20 blur-[100px] rounded-full"></div>
                </div>

                <h2 className="font-display text-3xl sm:text-4xl md:text-6xl mb-4 relative z-10">Initialize Simulation</h2>
                <p className="text-gray-500 text-sm sm:text-base mb-8 relative z-10 max-w-md">Access the full Digital Twin environment with live 3D simulation, analytics dashboard, and RL training controls.</p>
                <button
                    onClick={onEnter}
                    className="group relative px-10 sm:px-12 py-4 bg-white text-black text-base sm:text-lg font-bold rounded-full overflow-hidden hover:scale-105 transition-transform shadow-[0_0_40px_rgba(255,255,255,0.2)] z-10"
                >
                    <span className="relative z-10 flex items-center gap-3">
                        Launch Mission Control <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                    </span>
                    <div className="absolute inset-0 bg-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>
            </div>

            {/* FOOTER */}
            <footer className="bg-black border-t border-white/5 px-6 sm:px-8 md:px-12 py-12 sm:py-16">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 sm:gap-12 mb-12 sm:mb-16">
                        {/* Brand */}
                        <div className="sm:col-span-2 lg:col-span-1">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                                <span className="font-display font-bold text-sm tracking-widest uppercase">AquaQ MARL</span>
                            </div>
                            <p className="text-sm text-gray-500 leading-relaxed max-w-xs">
                                Quantum-Inspired Multi-Agent Reinforcement Learning for Autonomous Ocean Ecosystem Monitoring.
                            </p>
                        </div>

                        {/* Platform */}
                        <div>
                            <div className="text-[10px] font-bold tracking-widest text-gray-500 uppercase mb-4">Platform</div>
                            <div className="flex flex-col gap-2.5 text-sm text-gray-400">
                                <button onClick={onEnter} className="text-left hover:text-white transition-colors flex items-center gap-1.5">Analytics Dashboard <ArrowUpRight size={12} /></button>
                                <button onClick={onEnter} className="text-left hover:text-white transition-colors flex items-center gap-1.5">3D Simulation <ArrowUpRight size={12} /></button>
                                <button onClick={onEnter} className="text-left hover:text-white transition-colors flex items-center gap-1.5">Training Console <ArrowUpRight size={12} /></button>
                                <button onClick={onEnter} className="text-left hover:text-white transition-colors flex items-center gap-1.5">2D Cartography <ArrowUpRight size={12} /></button>
                            </div>
                        </div>

                        {/* Science */}
                        <div>
                            <div className="text-[10px] font-bold tracking-widest text-gray-500 uppercase mb-4">Science</div>
                            <div className="flex flex-col gap-2.5 text-sm text-gray-400">
                                <span className="hover:text-white transition-colors cursor-default">PPO Algorithm</span>
                                <span className="hover:text-white transition-colors cursor-default">Quantum Coherence</span>
                                <span className="hover:text-white transition-colors cursor-default">A* Pathfinding</span>
                                <span className="hover:text-white transition-colors cursor-default">Intrinsic Motivation</span>
                            </div>
                        </div>

                        {/* Data */}
                        <div>
                            <div className="text-[10px] font-bold tracking-widest text-gray-500 uppercase mb-4">Data Sources</div>
                            <div className="flex flex-col gap-2.5 text-sm text-gray-400">
                                <span className="hover:text-white transition-colors cursor-default">Copernicus Marine Service</span>
                                <span className="hover:text-white transition-colors cursor-default">Bay of Bengal (5°N-22°N)</span>
                                <span className="hover:text-white transition-colors cursor-default">NetCDF4 / Xarray</span>
                                <span className="hover:text-white transition-colors cursor-default">Monthly Temporal Slices</span>
                            </div>
                        </div>
                    </div>

                    {/* Bottom bar */}
                    <div className="border-t border-white/5 pt-6 sm:pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
                        <div className="text-xs text-gray-600">
                            AquaQ MARL Protocol — Quantum-Coordinated Ocean Intelligence
                        </div>
                        <div className="flex items-center gap-4 text-xs text-gray-600">
                            <span>Built with React + Three.js + FastAPI</span>
                            <span className="hidden sm:inline text-gray-800">|</span>
                            <span className="hidden sm:inline">Stable-Baselines3 + PyTorch</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
