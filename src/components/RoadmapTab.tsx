import { CheckCircle2, Circle, GitFork, Award, Waypoints, ExternalLink } from "lucide-react";
import { ROADMAP_NODES } from "../data";

export default function RoadmapTab() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in select-none">
      
      {/* 1. Main Interactive Mind-Map Timeline Panel */}
      <div className="lg:col-span-3 bg-[#171f33]/80 rounded-2xl border border-white/5 p-6 backdrop-blur-lg flex flex-col gap-6 shadow-xl">
        <div className="border-b border-white/5 pb-3">
          <span className="text-[10px] text-slate-400 font-mono uppercase tracking-widest font-bold">SYSTEM TELEMETRY EVOLUTION</span>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Waypoints className="w-5 h-5 text-[#4cd7f6]" />
            VisionOS Pro Development Roadmap
          </h2>
        </div>

        {/* Vertical connected timeline line nodes */}
        <div className="relative border-l border-white/10 ml-4 pl-8 py-2 space-y-8">
          {ROADMAP_NODES.map((node, idx) => {
            const isCompleted = node.status === "completed";
            const isActive = node.status === "active";
            
            return (
              <div key={node.id} className="relative group">
                
                {/* Node marker point on timeline bar */}
                <div className="absolute -left-[41px] top-1.5 z-10">
                  {isCompleted ? (
                    <div className="w-6 h-6 rounded-full bg-slate-950 border-2 border-[#31f483] flex items-center justify-center text-[#31f483] shadow shadow-emerald-900/50">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                  ) : isActive ? (
                    <div className="w-6 h-6 rounded-full bg-slate-950 border-2 border-[#4cd7f6] flex items-center justify-center text-[#4cd7f6] shadow shadow-cyan-900/50 animate-pulse">
                      <span className="w-2.5 h-2.5 bg-[#4cd7f6] rounded-full animate-ping" />
                      <span className="w-1.5 h-1.5 bg-[#4cd7f6] rounded-full absolute" />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-slate-950 border-2 border-slate-700 flex items-center justify-center text-slate-500">
                      <Circle className="w-2 h-2 fill-slate-700 text-slate-700" />
                    </div>
                  )}
                </div>

                {/* Glassmorphous Card content */}
                <div className="bg-black/30 group-hover:bg-[#1a2336] rounded-xl border border-white/5 p-5 transition-all duration-300 transform group-hover:translate-x-1 hover:border-white/10 shadow-md">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-2">
                    <h3 className="text-md font-semibold text-white tracking-wide">
                      {node.title}
                    </h3>
                    <div className="flex items-center gap-2 font-mono text-[10px] select-all">
                      <span className={`px-2 py-0.5 rounded uppercase leading-none font-bold ${
                        isCompleted 
                          ? "bg-[#31f483]/10 text-[#31f483]" 
                          : isActive 
                            ? "bg-cyan-500/10 text-[#4cd7f6]" 
                            : "bg-slate-800 text-slate-400"
                      }`}>
                        {node.status}
                      </span>
                      <span className="text-slate-500">{node.date}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed max-w-2xl mb-3">
                    {node.description}
                  </p>

                  <div className="flex inline-flex items-center gap-1.5 bg-white/3 border border-white/5 px-2.5 py-1 rounded font-mono text-[9px] text-[#4cd7f6]">
                    <span>TARGET TELEMETRY:</span>
                    <strong className="text-slate-300">{node.metrics}</strong>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Side Milestone Statistics & Badges Summary */}
      <div className="flex flex-col gap-6">
        
        {/* Core Architecture Badge */}
        <div className="bg-[#171f33]/80 rounded-2xl border border-white/5 p-5 backdrop-blur-lg flex flex-col gap-4 shadow-xl">
          <h2 className="text-sm font-bold text-slate-400 font-mono tracking-widest text-[10px] uppercase border-b border-white/5 pb-2">
            ENGINE MILSTONES
          </h2>
          <div className="flex flex-col items-center text-center p-4 bg-black/30 rounded-xl border border-white/5 gap-3">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#2563eb] to-[#4cd7f6] flex items-center justify-center text-white shadow-lg">
              <Award className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">YOLOv8 Edge Certified</h3>
              <p className="text-[10.5px] text-slate-400 font-mono leading-relaxed">
                Platform conforms to standards for ultra-low latency hardware models. Tested on Jetson CUDA registers.
              </p>
            </div>
          </div>
        </div>

        {/* Integration Stats list card */}
        <div className="bg-[#171f33]/80 rounded-2xl border border-white/5 p-5 backdrop-blur-lg flex flex-col gap-4 shadow-xl">
          <h2 className="text-sm font-bold text-slate-400 font-mono tracking-widest text-[10px] uppercase border-b border-white/5 pb-2">
            CURRENT BUILD STATS
          </h2>
          <div className="space-y-3 font-mono text-xs text-slate-300">
            <div className="flex justify-between py-1 border-b border-white/3">
              <span className="text-slate-500">Pipeline State:</span>
              <span className="text-[#31f483] font-bold">Stable (0.5.2)</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/3">
              <span className="text-slate-500">FP16 Weight Size:</span>
              <span className="text-white">42.8 MB</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/3">
              <span className="text-slate-500">Zero-Shot Parser:</span>
              <span className="text-indigo-400 font-bold">Gemini-3.5-Flash</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/3">
              <span className="text-slate-500">Hardware Targets:</span>
              <span className="text-amber-400">CUDA / EdgeTPU</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Telemetry Outlets:</span>
              <span className="text-slate-300">Port 3000 Ingress</span>
            </div>
          </div>

          <a 
            href="https://github.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="mt-2 bg-white/5 border border-white/10 hover:bg-white/10 text-slate-200 text-xs font-mono text-center py-2 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-all"
            id="link-github-repo"
          >
            <GitFork className="w-3.5 h-3.5" />
            Check Core Repository
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </a>
        </div>

      </div>

    </div>
  );
}
