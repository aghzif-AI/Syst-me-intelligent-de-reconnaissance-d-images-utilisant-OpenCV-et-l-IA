import { Menu, ShieldAlert, Cpu, HardDrive } from "lucide-react";

interface HeaderProps {
  hasApiKey: boolean;
  model: string;
}

export default function Header({ hasApiKey, model }: HeaderProps) {
  return (
    <header className="bg-[#0b1326]/95 backdrop-blur-md border-b border-white/5 px-4 py-3 sticky top-0 z-40 flex items-center justify-between">
      {/* Left Menu & App Name */}
      <div className="flex items-center gap-3">
        <button 
          className="p-1.5 rounded bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          title="Toggle Navigation Menu"
          aria-label="Toggle Navigation Menu"
          id="btn-nav-menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex flex-col">
          <span className="text-sm font-semibold tracking-wider text-slate-400 font-mono text-[10px] leading-none">
            SYNTHETIC INTELLIGENCE INTERFACE
          </span>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            VisionOS <span className="text-[#4cd7f6] font-extrabold text-[#4cd7f6]">Pro</span>
          </h1>
        </div>
      </div>

      {/* Connectivity Status Bars */}
      <div className="flex items-center gap-2">
        {/* GitHub integration badge (from screenshot) */}
        <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4cd7f6] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4cd7f6]"></span>
          </span>
          <span className="text-xs font-mono text-slate-300">GitHub: Connected</span>
        </div>

        {/* Server status indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
          <Cpu className="w-3.5 h-3.5 text-[#31f483]" />
          <span className="text-xs font-mono text-[#31f483] hidden md:inline">CUDA Accel</span>
          <span className="text-xs font-mono text-slate-300">Jetson AGX</span>
        </div>

        {/* Gemini key status badge */}
        <div 
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-mono transition-colors ${
            hasApiKey 
              ? "bg-indigo-950/40 text-indigo-300 border-indigo-500/20" 
              : "bg-amber-950/40 text-amber-300 border-amber-500/20"
          }`}
          title={hasApiKey ? "Gemini-3.5 Vision AI pipeline active" : "Gemini API key not found. Using fast simulator mode."}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${hasApiKey ? "bg-indigo-400" : "bg-amber-400"}`} />
          <span>Gemini: {hasApiKey ? "ONLINE" : "SIMULATED"}</span>
        </div>
      </div>
    </header>
  );
}
