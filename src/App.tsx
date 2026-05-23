import { useState, useEffect } from "react";
import Header from "./components/Header";
import LiveStreamPanel from "./components/LiveStreamPanel";
import TerminalLogs from "./components/TerminalLogs";
import ConfigurationPanel from "./components/ConfigurationPanel";
import LibraryTab from "./components/LibraryTab";
import RoadmapTab from "./components/RoadmapTab";
import BottomNavBar from "./components/BottomNavBar";

import { VideoSource, VisionObject, DetectorModel, LogEntry, LibraryItem, Tab } from "./types";
import { CAMERA_SOURCES, INITIAL_LOGS, MOCK_LIBRARY_ITEMS } from "./data";
import { Monitor, RefreshCcw } from "lucide-react";

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<Tab>("live");

  // Core Vision Parameters State
  const [selectedSource, setSelectedSource] = useState<VideoSource>(CAMERA_SOURCES[0]);
  const [model, setModel] = useState<DetectorModel>("yolov8-realtime");
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(50);
  const [fpsLimit, setFpsLimit] = useState<number>(30);
  const [allowedClasses, setAllowedClasses] = useState<string[]>([]);

  // Logs & Library Catalog State
  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);
  const [libraryItems, setLibraryItems] = useState<LibraryItem[]>(MOCK_LIBRARY_ITEMS);
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);

  // Poll backend health status on startup to detect Gemini Key presence
  useEffect(() => {
    async function checkBackendHealth() {
      try {
        const response = await fetch("/api/health");
        if (response.ok) {
          const data = await response.json();
          setHasApiKey(data.hasApiKey);
          if (data.hasApiKey) {
            addLog("success", "INTELLIGENCE", "Gemini-3.5 Vision AI cognitive link online.");
          } else {
            addLog("warning", "INTELLIGENCE", "Process environment does not expose standard 'GEMINI_API_KEY'. Running Local Sim Mode.");
          }
        }
      } catch (err) {
        addLog("error", "SYSTEM", "Communication fail with host express API route.");
      }
    }
    checkBackendHealth();
  }, []);

  // System Log insertion helper
  const addLog = (level: "success" | "info" | "warning" | "error", category: string, message: string) => {
    const now = new Date();
    const timeStr = now.toTimeString().split(" ")[0]; // "10:44:33"
    const newEntry: LogEntry = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      timestamp: timeStr,
      level,
      category,
      message,
    };
    setLogs((prev) => [...prev, newEntry]);
  };

  // Erase log terminal panel state
  const handleClearLogs = () => {
    setLogs([]);
  };

  // Execute terminal prompt inputs
  const handleExecuteCommand = (command: string) => {
    const trimmed = command.trim();
    addLog("info", "COMMAND", `Executing execution pipe: '${trimmed}'`);

    const lower = trimmed.toLowerCase();
    
    if (lower === "/clear") {
      setLogs([]);
    } else if (lower === "/help") {
      addLog("info", "HELP", "Available commands: /clear, /list, /status, /threshold <val>, /fps <val>, /help");
    } else if (lower === "/list") {
      addLog("info", "LIST", `Active Sources: [${CAMERA_SOURCES.map((s) => s.id).join(", ")}]`);
      addLog("info", "LIST", `Select Model Architecture: "${model}"`);
    } else if (lower === "/status") {
      const activeObjectsCount = selectedSource.simulatedObjects.filter((o) => o.confidence >= confidenceThreshold).length;
      addLog("success", "STATUS", `System status: ACTIVE | Latency: 12ms | Filters: [Threshold: ${confidenceThreshold}%]`);
      addLog("info", "STATUS", `Linked API: ${hasApiKey ? "Gemini-3.5 (Prod)" : "YOLOv8 Edge Simulator (Local)"}`);
      addLog("info", "STATUS", `Active streams monitoring: ${selectedSource.id} containing ${activeObjectsCount} filtered frames.`);
    } else if (lower.startsWith("/threshold ")) {
      const parts = trimmed.split(" ");
      const val = parseInt(parts[1]);
      if (!isNaN(val) && val >= 5 && val <= 95) {
        setConfidenceThreshold(val);
        addLog("success", "CONFIG", `Successfully updated confidence parameter threshold logic to: ${val}%`);
      } else {
        addLog("error", "CONFIG", "Parameter value invalid. Threshold must compile to an integer between 5% and 95%.");
      }
    } else if (lower.startsWith("/fps ")) {
      const parts = trimmed.split(" ");
      const val = parseInt(parts[1]);
      if (!isNaN(val) && val >= 1 && val <= 60) {
        setFpsLimit(val);
        addLog("success", "CONFIG", `Throttled frame loop rates limit dynamically adjusted to: ${val} FPS`);
      } else {
        addLog("error", "CONFIG", "Invalid selection. Refresh speed range boundaries sit between 1 and 60 FPS.");
      }
    } else {
      addLog("warning", "SHELL", `bash: command syntax '${trimmed}' unrecognized. Type /help to list accessible instructions.`);
    }
  };

  // Configuration modifiers
  const handleToggleClass = (className: string) => {
    setAllowedClasses((prev) => {
      const exists = prev.includes(className);
      if (exists) {
        const filtered = prev.filter((c) => c !== className);
        addLog("info", "CONFIG", `Removed custom detection tracking filter hook for: '${className}'`);
        return filtered;
      } else {
        addLog("info", "CONFIG", `Subscribed model output filter target identifier to include: '${className}'`);
        return [...prev, className];
      }
    });
  };

  const handleResetControls = () => {
    setModel("yolov8-realtime");
    setConfidenceThreshold(50);
    setFpsLimit(30);
    setAllowedClasses([]);
    addLog("success", "CONFIG", "Flushed operational parameters back to safe factory default calibrations.");
  };

  // Register frame captured into local library
  const handleSaveToLibrary = (camera: string, imageUrl: string, objects: VisionObject[]) => {
    const avgScore = objects.length > 0 
      ? Math.round(objects.reduce((acc, c) => acc + c.confidence, 0) / objects.length)
      : 85;

    const date = new Date();
    // Format "YYYY-MM-DD HH:MM:SS"
    const timestampStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}:${String(date.getSeconds()).padStart(2, "0")}`;

    const parsedObjects: VisionObject[] = objects.map((obj, i) => ({
      id: `saved_${Date.now()}_${i}`,
      label: obj.label,
      box: [...obj.box] as [number, number, number, number],
      confidence: obj.confidence,
    }));

    const newItem: LibraryItem = {
      id: `lib_item_${Date.now()}`,
      timestamp: timestampStr,
      camera,
      imageUrl,
      model,
      accuracy: avgScore,
      objects: parsedObjects,
    };

    setLibraryItems((prev) => [newItem, ...prev]);
  };

  const handleDeleteSnapshot = (id: string) => {
    setLibraryItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#0b1326] text-[#dae2fd] flex flex-col font-sans selection:bg-[#2563eb] selection:text-white pb-24">
      {/* Dynamic Navigation Top BAR Header */}
      <Header hasApiKey={hasApiKey} model={model} />

      {/* Main Content Arena Grid */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:py-8">
        
        {/* TAB 1: Real-Time Stream View Controller */}
        {activeTab === "live" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
            {/* Left Column (2 Grid columns): Live Stream feed + drag and drop */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              
              {/* Camera Source Selector Pills Container Card */}
              <div className="bg-[#171f33]/80 border border-white/5 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 backdrop-blur-lg shadow-lg">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-gradient-to-r from-blue-600 to-[#10b981] rounded-xl text-white">
                    <Monitor className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white leading-none">Stream Selectors</h2>
                    <span className="text-[11px] text-slate-400 font-mono">Multiplexed RTSP stream boundaries</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 w-full sm:w-auto justify-center">
                  {CAMERA_SOURCES.map((src) => {
                    const isSelected = selectedSource.id === src.id;
                    return (
                      <button
                        key={src.id}
                        onClick={() => {
                          setSelectedSource(src);
                          addLog("info", "ACQUISITION", `Pointed vision multiplexer output to capture camera channel: ${src.id}`);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold select-none border transition-all ${
                          isSelected
                            ? "bg-gradient-to-r from-blue-600 to-[#1d4ed8] text-white border-blue-500 shadow-md shadow-blue-900/10 scale-[1.02]"
                            : "bg-slate-950/40 text-slate-400 border-white/5 hover:border-white/10 hover:text-slate-200"
                        }`}
                        id={`btn-select-cam-${src.id}`}
                      >
                        {src.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Lensing feed overlay boxes panel */}
              <LiveStreamPanel
                currentSource={selectedSource}
                model={model}
                confidenceThreshold={confidenceThreshold}
                fpsLimit={fpsLimit}
                allowedClasses={allowedClasses}
                addLog={addLog}
                onSaveToLibrary={handleSaveToLibrary}
              />
            </div>

            {/* Right Column (1 Grid column): Configuration panel + UNIX logs display */}
            <div className="flex flex-col gap-6 lg:col-span-1">
              {/* Sliders Calibration Panel */}
              <ConfigurationPanel
                model={model}
                confidenceThreshold={confidenceThreshold}
                fpsLimit={fpsLimit}
                allowedClasses={allowedClasses}
                onChangeModel={(m) => {
                  setModel(m);
                  addLog("info", "MODEL", `Flipped backend inference core processor algorithm: ${m}`);
                }}
                onChangeConfidence={setConfidenceThreshold}
                onChangeFps={setFpsLimit}
                onToggleClass={handleToggleClass}
                onResetControls={handleResetControls}
              />

              {/* Real-time Unix Terminal outputs */}
              <TerminalLogs
                logs={logs}
                onClearLogs={handleClearLogs}
                onExecuteCommand={handleExecuteCommand}
              />
            </div>
          </div>
        )}

        {/* TAB 2: Historical Local Snapshot Index */}
        {activeTab === "library" && (
          <LibraryTab
            items={libraryItems}
            onDeleteSnapshot={handleDeleteSnapshot}
            addLog={addLog}
          />
        )}

        {/* TAB 3: Tech Development Milestones Roadmap */}
        {activeTab === "roadmap" && (
          <RoadmapTab />
        )}

      </main>

      {/* Persistent Floating Bottom Tab Switcher NavBar */}
      <BottomNavBar
        activeTab={activeTab}
        setActiveTab={(t) => {
          setActiveTab(t);
          addLog("info", "UI", `Navigated viewport focus tab to index: ${t.toUpperCase()}`);
        }}
        savedCount={libraryItems.length}
      />
    </div>
  );
}
