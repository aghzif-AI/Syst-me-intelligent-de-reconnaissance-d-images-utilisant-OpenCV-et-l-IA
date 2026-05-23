import { Monitor, Library, Route } from "lucide-react";
import { Tab } from "../types";

interface BottomNavBarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  savedCount: number;
}

export default function BottomNavBar({ activeTab, setActiveTab, savedCount }: BottomNavBarProps) {
  const tabs = [
    {
      id: "live" as Tab,
      label: "Live",
      icon: Monitor,
      tooltip: "Live stream monitoring viewport"
    },
    {
      id: "library" as Tab,
      label: "Library",
      icon: Library,
      countBadge: savedCount,
      tooltip: "Archived object snapshot index"
    },
    {
      id: "roadmap" as Tab,
      label: "Roadmap",
      icon: Route,
      tooltip: "Platform evolution tracking"
    }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#0b1326]/95 border-t border-white/5 py-2 px-6 safe-bottom-padding z-40 flex justify-around items-center backdrop-blur-md shadow-[0_-8px_24px_rgba(0,0,0,0.5)]">
      <div className="w-full max-w-lg mx-auto flex justify-around items-center">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-col items-center gap-1 py-1 px-4 rounded-xl focus:outline-none transition-all relative select-none w-20 group"
              title={tab.tooltip}
              id={`nav-tab-${tab.id}`}
            >
              {/* Highlight background glow */}
              {isActive && (
                <div className="absolute inset-0 w-full h-full bg-[#2563eb]/10 blur-md rounded-full pointer-events-none transition-opacity" />
              )}

              {/* Icon Container with active colors */}
              <div className="relative">
                <Icon 
                  className={`w-5.5 h-5.5 transition-transform group-hover:scale-105 duration-200 ${
                    isActive ? "text-[#4cd7f6]" : "text-slate-400 group-hover:text-slate-300"
                  }`} 
                />
                
                {/* Count indicator for Library snap counts */}
                {tab.countBadge !== undefined && tab.countBadge > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-gradient-to-r from-rose-500 to-red-600 text-white font-mono text-[9px] font-extrabold w-4.5 h-4.5 rounded-full flex items-center justify-center border border-slate-950 shadow-sm shadow-red-950">
                    {tab.countBadge}
                  </span>
                )}
              </div>

              {/* Label text */}
              <span className={`text-[11px] font-mono tracking-wide font-medium leading-none ${
                isActive ? "text-slate-100 font-semibold" : "text-slate-500 group-hover:text-slate-400"
              }`}>
                {tab.label}
              </span>

              {/* Minute blue active indicator dot at the bottom center (matches screenshot reference) */}
              {isActive && (
                <span className="absolute bottom-[-4px] h-1.5 w-1.5 rounded-full bg-[#4cd7f6] ring-2 ring-[#4cd7f6]/40 scale-110" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
