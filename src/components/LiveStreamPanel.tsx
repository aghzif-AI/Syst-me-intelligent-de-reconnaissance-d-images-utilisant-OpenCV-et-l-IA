import React, { useRef, useState, useEffect } from "react";
import { Maximize2, MoreVertical, Upload, RefreshCw, AlertCircle, Bookmark, Play, Pause, Sparkles } from "lucide-react";
import { VideoSource, VisionObject, DetectorModel } from "../types";

interface LiveStreamPanelProps {
  currentSource: VideoSource;
  model: DetectorModel;
  confidenceThreshold: number;
  fpsLimit: number;
  allowedClasses: string[];
  addLog: (level: "success" | "info" | "warning" | "error", category: string, message: string) => void;
  onSaveToLibrary: (camera: string, imageUrl: string, objects: VisionObject[]) => void;
}

export default function LiveStreamPanel({
  currentSource,
  model,
  confidenceThreshold,
  fpsLimit,
  allowedClasses,
  addLog,
  onSaveToLibrary,
}: LiveStreamPanelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Stream state
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [simulatedObjects, setSimulatedObjects] = useState<VisionObject[]>([]);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processMethod, setProcessMethod] = useState<"simulated" | "gemini">("simulated");
  const [detectSourceLabel, setDetectSourceLabel] = useState<string>("Simulation");

  // Physics loop state for floating boxes
  const positionsRef = useRef<Array<{ x: number; y: number; vx: number; vy: number }>>([]);

  // Initialize objects
  useEffect(() => {
    if (uploadedImage) return; // Keep uploaded image's fixed boxes

    // Set up positions and speeds
    positionsRef.current = currentSource.simulatedObjects.map((obj) => ({
      x: obj.box[1], // xmin
      y: obj.box[0], // ymin
      vx: obj.speedX,
      vy: obj.speedY,
    }));

    // Initial load
    const initialObjs: VisionObject[] = currentSource.simulatedObjects.map((obj, idx) => ({
      id: `sim_${currentSource.id}_${idx}`,
      label: obj.label,
      box: [...obj.box] as [number, number, number, number],
      confidence: obj.confidence,
    }));
    setSimulatedObjects(initialObjs);
    setDetectSourceLabel("YOLOv8 Core");
  }, [currentSource, uploadedImage]);

  // Real-time tracking simulation loop (60fps, throttled by fpsLimit)
  useEffect(() => {
    if (!isPlaying || uploadedImage) return;

    let actionTimer: NodeJS.Timeout;
    const intervalTime = 1000 / fpsLimit;

    const runSimulationStep = () => {
      setSimulatedObjects((prevObjs) => {
        return prevObjs.map((obj, idx) => {
          const config = currentSource.simulatedObjects[idx];
          if (!config || config.speedX === 0 && config.speedY === 0) return obj;

          let pos = positionsRef.current[idx];
          if (!pos) {
            pos = { x: obj.box[1], y: obj.box[0], vx: config.speedX, vy: config.speedY };
            positionsRef.current[idx] = pos;
          }

          // Move
          let nextX = pos.x + pos.vx;
          let nextY = pos.y + pos.vy;

          // Bounce limits
          let vx = pos.vx;
          let vy = pos.vy;

          if (nextX < config.minX || nextX > config.maxX) {
            vx = -vx;
            nextX = Math.max(config.minX, Math.min(config.maxX, nextX));
          }
          if (nextY < config.minY || nextY > config.maxY) {
            vy = -vy;
            nextY = Math.max(config.minY, Math.min(config.maxY, nextY));
          }

          positionsRef.current[idx] = { x: nextX, y: nextY, vx, vy };

          // New bounding box width/height should match config
          const boxWidth = config.box[3] - config.box[1];
          const boxHeight = config.box[2] - config.box[0];

          // Modulate confidence slightly
          const driftConf = Math.min(
            100,
            Math.max(20, config.confidence + Math.floor(Math.sin(Date.now() / 1500) * 3))
          );

          return {
            ...obj,
            confidence: driftConf,
            box: [nextY, nextX, nextY + boxHeight, nextX + boxWidth] as [number, number, number, number],
          };
        });
      });
    };

    const handleLoop = () => {
      runSimulationStep();
      actionTimer = setTimeout(handleLoop, intervalTime);
    };

    actionTimer = setTimeout(handleLoop, intervalTime);

    return () => {
      clearTimeout(actionTimer);
    };
  }, [isPlaying, currentSource, fpsLimit, uploadedImage]);

  // Filter detected objects depending on controls (threshold + active tags)
  const displayedObjects = (uploadedImage ? simulatedObjects : simulatedObjects).filter((obj) => {
    const isClassAllowed = allowedClasses.length === 0 || allowedClasses.includes(obj.label.toLowerCase());
    const isAboveThreshold = obj.confidence >= confidenceThreshold;
    return isClassAllowed && isAboveThreshold;
  });

  // Handle image upload drag-and-drop
  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      addLog("error", "UPLOAD", `File '${file.name}' is not supporting image mime types.`);
      return;
    }

    addLog("info", "UPLOAD", `Ingesting payload: '${file.name}' (${Math.round(file.size / 1024)} KB)`);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target?.result as string;
      setUploadedImage(base64);
      addLog("success", "INFERENCE", "Image successfully uploaded. Ready for detection analysis.");

      // By default, run a quick edge simulation or trigger Gemini detection popup
      processUploadedImage(base64, "simulated");
    };
    reader.readAsDataURL(file);
  };

  const processUploadedImage = async (base64Image: string, method: "simulated" | "gemini") => {
    setIsProcessing(true);
    setProcessMethod(method);
    addLog("info", "INFERENCE", `Starting image parsing using ${method === "gemini" ? "Gemini-3.5 Vision" : "YOLO Simulation"}...`);

    if (method === "gemini") {
      setDetectSourceLabel("Gemini Vision AI / Smart Agent");
      try {
        const response = await fetch("/api/vision/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ image: base64Image }),
        });

        if (!response.ok) {
          throw new Error("Local backend or Gemini processing failed.");
        }

        const data = await response.json();
        const mappedObjects: VisionObject[] = (data.objects || []).map((obj: any, index: number) => ({
          id: `gemini_${Date.now()}_${index}`,
          label: obj.label,
          box: obj.box as [number, number, number, number],
          confidence: Math.round(obj.confidence),
        }));

        setSimulatedObjects(mappedObjects);
        setIsProcessing(false);

        if (data.simulated) {
          addLog("success", "INFERENCE", `Completed zero-shot detection. (Simulation fallback) Detected ${mappedObjects.length} entities.`);
        } else {
          addLog("success", "GEMINI", `Completed zero-shot detection with Gemini API. Found ${mappedObjects.length} premium detections.`);
        }

      } catch (err: any) {
        setIsProcessing(false);
        addLog("error", "GEMINI", `Gemini API parsing failed: ${err.message || err}. Falling back to simulation.`);
        // Fallback to quick image simulation
        fallbackUploadedSimulation();
      }
    } else {
      // Local YOLO Simulated processing
      setDetectSourceLabel("YOLOv8 Edge Layer");
      setTimeout(() => {
        fallbackUploadedSimulation();
        setIsProcessing(false);
      }, 1200);
    }
  };

  const fallbackUploadedSimulation = () => {
    const fallbackBoxes: VisionObject[] = [
      { id: "upl_1", label: "laptop", box: [15, 20, 60, 50], confidence: 91 },
      { id: "upl_2", label: "bottle", box: [30, 65, 75, 85], confidence: 85 },
      { id: "upl_3", label: "pedestrian", box: [10, 5, 90, 32], confidence: 88 },
    ];
    setSimulatedObjects(fallbackBoxes);
    addLog("success", "INFERENCE", "YOLOv8 simulation labeled static structures. Multi-bounding generated.");
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleSelectFile = () => {
    fileInputRef.current?.click();
  };

  const clearUpload = () => {
    setUploadedImage(null);
    setSimulatedObjects([]);
    addLog("info", "SYSTEM", "Reset livestream focus layout back to standard stream feed.");
  };

  const handleCaptureSnapshot = () => {
    const activeImg = uploadedImage || currentSource.url;
    onSaveToLibrary(
      uploadedImage ? `Uploaded Picture (${detectSourceLabel})` : currentSource.name,
      activeImg,
      displayedObjects
    );
    addLog("success", "ARCHIVE", "Cached spatial snapshot in unified Library index.");
  };

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Main Live Stream Container */}
      <div className="relative rounded-2xl border border-white/5 bg-[#171f33]/80 overflow-hidden backdrop-blur-lg shadow-xl">
        
        {/* Stream Banner Top Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-white/2 border-b border-white/5 font-mono text-xs">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className={`animate-pulse absolute inline-flex h-full w-full rounded-full ${uploadedImage ? "bg-[#eaddff]" : "bg-[#4cd7f6]"} opacity-75`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${uploadedImage ? "bg-[#d2bbff]" : "bg-[#4cd7f6]"}`}></span>
            </span>
            <span className="text-slate-300 font-semibold tracking-wider flex items-center gap-1.5">
              {uploadedImage ? "ANALYSIS FOCUS VIEW:" : "LIVE FEED STREAM:"}
              <span className="text-[#4cd7f6]">
                {uploadedImage ? "STATIC_UPLOAD" : currentSource.id}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-3 text-slate-400">
            <span className="text-[10px] bg-white/5 text-slate-400 px-1.5 py-0.5 rounded font-bold uppercase tracking-widest leading-none">
              {detectSourceLabel}
            </span>
            <button 
              className="hover:text-white transition-colors p-1 rounded" 
              title="Fullscreen Diagnostic View"
              aria-label="Fullscreen Diagnostic View"
              id="btn-stream-fullscreen"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button 
              className="hover:text-white transition-colors p-1 rounded"
              title="More Options"
              aria-label="More Options"
              id="btn-stream-options"
            >
              <MoreVertical className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Stream Visual Frame Canvas */}
        <div 
          className="relative min-h-[220px] sm:min-h-[350px] bg-slate-950 flex items-center justify-center overflow-hidden"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          {isProcessing ? (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-4 text-center p-6">
              <RefreshCw className="w-12 h-12 text-[#4cd7f6] animate-spin" />
              <div className="space-y-1">
                <p className="text-white text-sm font-semibold tracking-wide">
                  Processing Vision Frames with {processMethod === "gemini" ? "Gemini 3.5" : "YOLOv8 Pipeline"}
                </p>
                <p className="text-xs text-slate-400 max-w-[280px]">
                  Extracting visual boundaries, spatial metadata, and labels.
                </p>
              </div>
            </div>
          ) : null}

          {/* Core Image Display */}
          <img 
            src={uploadedImage || currentSource.url} 
            alt="VISION_OS_STREAM_FEED" 
            className="w-full h-auto object-cover max-h-[460px] opacity-90 brightness-95"
            referrerPolicy="no-referrer"
          />

          {/* Computer Vision Overlay Grid (Cool HUD Vibe) */}
          <div className="absolute inset-0 pointer-events-none border border-white/5 z-0" />
          <div className="absolute top-4 right-4 bg-slate-950/70 border border-white/10 text-slate-300 font-mono text-[9px] px-2 py-1 rounded select-none pointer-events-none backdrop-blur-md">
            FPS: {uploadedImage ? "00 (STATIC)" : `${isPlaying ? fpsLimit : 0}`} | RES: 1920x1080 | INF: {uploadedImage ? "—" : "12ms"}
          </div>

          {/* Draw Bounding Boxes */}
          {!isProcessing && displayedObjects.map((obj) => (
            <div
              key={obj.id}
              className="absolute border-[2.2px] pointer-events-auto transition-all duration-150 ease-out flex flex-col justify-start"
              style={{
                top: `${obj.box[0]}%`,
                left: `${obj.box[1]}%`,
                height: `${obj.box[2] - obj.box[0]}%`,
                width: `${obj.box[3] - obj.box[1]}%`,
                borderColor: obj.label === "car" ? "#4cd7f6" : obj.label === "pedestrian" ? "#31f483" : "#d2bbff",
              }}
              title={`${obj.label.toUpperCase()} (${obj.confidence}%)`}
            >
              {/* Box Tag Label */}
              <div 
                className="absolute text-[9px] sm:text-[10px] font-mono font-bold px-1.5 py-0.5 whitespace-nowrap text-slate-950 flex items-center gap-1 leading-none select-none"
                style={{
                  top: "-20px",
                  left: "-2.2px",
                  backgroundColor: obj.label === "car" ? "#4cd7f6" : obj.label === "pedestrian" ? "#31f483" : "#d2bbff",
                }}
              >
                <span>{obj.label.toUpperCase()} ({obj.confidence}%)</span>
              </div>
            </div>
          ))}

          {/* HUD Target Crosshair Accent */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-20">
            <div className="w-8 h-8 border border-white rounded-full flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-[#4cd7f6] rounded-full" />
            </div>
          </div>
        </div>

        {/* Live Controls Bottom Rail Section */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 bg-slate-950/90 border-t border-white/5">
          {!uploadedImage ? (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-2 rounded-full flex items-center justify-center transition-colors ${
                  isPlaying 
                    ? "bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20" 
                    : "bg-[#31f483]/10 text-[#31f483] border border-[#31f483]/20 hover:bg-[#31f483]/20"
                }`}
                title={isPlaying ? "Pause Stream Frame Capturing" : "Resume Live Stream Lensing"}
                id="btn-stream-toggle-play"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <div className="flex flex-col text-left">
                <span className="text-[10px] text-slate-400 font-mono tracking-wider font-bold">STATUS</span>
                <span className={`text-xs font-mono font-semibold ${isPlaying ? "text-[#31f483]" : "text-amber-400"}`}>
                  ● {isPlaying ? "ACQUISITION CAPTURING" : "PAUSED"}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={clearUpload}
                className="bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-mono transition-colors"
                id="btn-stream-clear-upload"
              >
                ← Return to Camera {currentSource.id}
              </button>
              <div className="flex gap-1.5">
                <button
                  onClick={() => processUploadedImage(uploadedImage, "simulated")}
                  disabled={isProcessing}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors flex items-center gap-1.5 ${
                    processMethod === "simulated" && !isProcessing
                      ? "bg-slate-800 text-slate-100 border border-white/20"
                      : "bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white border border-white/5"
                  }`}
                  id="btn-analyze-yolo"
                >
                  <RefreshCw className={`w-3 h-3 ${isProcessing && processMethod === "simulated" ? "animate-spin" : ""}`} />
                  YOLOv8 Sim
                </button>
                <button
                  onClick={() => processUploadedImage(uploadedImage, "gemini")}
                  disabled={isProcessing}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors flex items-center gap-1.5 ${
                    processMethod === "gemini" && !isProcessing
                      ? "bg-indigo-900/40 text-indigo-200 border border-indigo-500/30"
                      : "bg-indigo-950/20 text-indigo-300 hover:bg-indigo-950/50 hover:text-indigo-200 border border-indigo-500/10"
                  }`}
                  title="Query real backend Gemini intelligence client"
                  id="btn-analyze-gemini"
                >
                  <Sparkles className="w-3 h-3" />
                  Gemini AI
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono text-slate-400">
              Filtered: <strong className="text-white">{displayedObjects.length}</strong> / {simulatedObjects.length} targets
            </span>
            <button
              onClick={handleCaptureSnapshot}
              className="bg-[#2563eb]/90 text-slate-100 hover:bg-blue-600 transition-all font-mono text-[11px] px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 border border-white/10 hover:scale-[1.02] shadow-md shadow-blue-900/10 active:scale-[0.98]"
              title="Commit active detection to secure visual local library"
              id="btn-stream-capture"
            >
              <Bookmark className="w-3.5 h-3.5" />
              Capture Snapshot
            </button>
          </div>
        </div>
      </div>

      {/* 2. Drag & Drop Media Core Container Panel */}
      <div 
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleSelectFile}
        className="dashed-card group rounded-2xl border-2 border-dashed border-white/10 bg-[#131b2e]/60 hover:bg-[#171f33]/90 hover:border-blue-500/40 transition-all cursor-pointer p-8 flex flex-col items-center justify-center text-center gap-4 relative overflow-hidden"
      >
        {/* Visual background ripple aura */}
        <div className="absolute inset-0 w-full h-full bg-gradient-to-t from-blue-600/0 to-blue-600/3 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-300" />

        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
          }}
          className="hidden" 
          accept="image/*"
        />

        <div className="w-14 h-14 rounded-full bg-[#171f33] border border-white/5 flex items-center justify-center text-slate-300 group-hover:text-blue-400 group-hover:border-blue-500/20 group-hover:scale-110 transition-all duration-300 shadow-md">
          <Upload className="w-6 h-6" />
        </div>

        <div className="space-y-1.5 z-10">
          <h3 className="text-md font-semibold tracking-wide text-slate-200 group-hover:text-white transition-colors">
            Drag & Drop Media
          </h3>
          <p className="text-xs text-slate-400 max-w-[320px] mx-auto leading-relaxed">
            Drop your own picture here or <span className="text-[#4cd7f6] underline font-semibold">browse files</span>. Choose "Gemini AI" to parse real labels!
          </p>
          <div className="flex items-center justify-center gap-3 pt-2 text-[10px] font-mono text-slate-500">
            <span>JPG • PNG</span>
            <span>|</span>
            <span>MAX 50MB</span>
          </div>
        </div>
      </div>
    </div>
  );
}
