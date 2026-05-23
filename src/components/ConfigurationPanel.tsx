import { Sliders, CheckSquare, Square, RefreshCcw } from "lucide-react";
import { DetectorModel } from "../types";

interface ConfigurationPanelProps {
  model: DetectorModel;
  confidenceThreshold: number;
  fpsLimit: number;
  allowedClasses: string[];
  onChangeModel: (model: DetectorModel) => void;
  onChangeConfidence: (val: number) => void;
  onChangeFps: (val: number) => void;
  onToggleClass: (className: string) => void;
  onResetControls: () => void;
}

const SUPPORTED_CLASSES = ["car", "pedestrian", "backpack", "bottle", "traffic light", "laptop", "truck"];

export default function ConfigurationPanel({
  model,
  confidenceThreshold,
  fpsLimit,
  allowedClasses,
  onChangeModel,
  onChangeConfidence,
  onChangeFps,
  onToggleClass,
  onResetControls,
}: ConfigurationPanelProps) {
  return (
    <div className="rounded-2xl border border-white/5 bg-[#171f33]/80 p-5 backdrop-blur-lg flex flex-col gap-5 shadow-xl">
      {/* Container Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Sliders className="w-4.5 h-4.5 text-[#4cd7f6]" />
          Configuration Engine
        </h2>
        <button
          onClick={onResetControls}
          className="text-[11px] font-mono text-[#4cd7f6] opacity-80 hover:opacity-100 flex items-center gap-1 hover:underline bg-white/5 px-2 py-1 rounded border border-white/5 transition-all"
          title="Reset back to safe default parameters"
          id="btn-config-reset"
        >
          <RefreshCcw className="w-3 h-3" />
          Set Defaults
        </button>
      </div>

      {/* Model Selection Dropdown */}
      <div className="space-y-2">
        <label htmlFor="model-select" className="text-[10px] font-mono tracking-widest text-slate-400 font-bold block uppercase">
          MODEL ARCHITECTURE
        </label>
        <select
          id="model-select"
          value={model}
          onChange={(e) => onChangeModel(e.target.value as DetectorModel)}
          className="w-full bg-slate-950/80 border border-white/10 hover:border-white/20 transition-colors rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#4cd7f6] outline-none"
        >
          <option value="yolov8-realtime">YOLOv8 - Realtime (Default)</option>
          <option value="yolov8-large">YOLOv8 - Large (High Accuracy)</option>
          <option value="ssd-mobilenet">SSD-MobileNet (Edge Optimization)</option>
          <option value="gemini-3.5">Gemini-3.5 Auto-Detect (Multimodal AI)</option>
        </select>
        <p className="text-[10.5px] font-mono text-slate-500 leading-relaxed">
          {model === "yolov8-realtime" && "Sub-10ms inference processing mapped over 80 standard COCO target tags."}
          {model === "yolov8-large" && "Deep convolutional layers tracking dense overlaps. Tailored for heavy computing rigs."}
          {model === "ssd-mobilenet" && "Single-shot detections designed to preserve CPU cycle registers."}
          {model === "gemini-3.5" && "Leverages Gemini-3.5-Flash zero-shot reasoning. Supports complex spatial layouts."}
        </p>
      </div>

      {/* Sliders Container */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Confidence Threshold */}
        <div className="space-y-2 bg-black/20 p-3 rounded-xl border border-white/10">
          <div className="flex justify-between items-center text-xs font-mono text-slate-400">
            <span className="font-bold">CONFIDENCE GAP</span>
            <span className="text-[#4cd7f6] font-extrabold">{confidenceThreshold}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="95"
            value={confidenceThreshold}
            onChange={(e) => onChangeConfidence(Number(e.target.value))}
            className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#4cd7f6]"
            id="slider-confidence"
          />
          <span className="text-[9px] text-slate-500 font-mono italic block">Suppress noisy predictions below this percentage.</span>
        </div>

        {/* Frame rate FPS limit */}
        <div className="space-y-2 bg-black/20 p-3 rounded-xl border border-white/10">
          <div className="flex justify-between items-center text-xs font-mono text-slate-400">
            <span className="font-bold">FRAME RATE REFRESH</span>
            <span className="text-[#31f483] font-extrabold">{fpsLimit} FPS</span>
          </div>
          <input
            type="range"
            min="1"
            max="60"
            value={fpsLimit}
            onChange={(e) => onChangeFps(Number(e.target.value))}
            className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#31f483]"
            id="slider-fps"
          />
          <span className="text-[9px] text-slate-500 font-mono italic block">Throttled frame loops to moderate heat dissipation.</span>
        </div>
      </div>

      {/* Classes filtration box */}
      <div className="space-y-2">
        <label className="text-[10px] font-mono tracking-widest text-slate-400 font-bold block uppercase">
          TARGET CLASS FILTERS
        </label>
        <div className="flex flex-wrap gap-2 pt-1">
          {SUPPORTED_CLASSES.map((cls) => {
            const isActive = allowedClasses.length === 0 || allowedClasses.includes(cls);
            return (
              <button
                key={cls}
                onClick={() => onToggleClass(cls)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-all ${
                  isActive
                    ? "bg-[#2563eb]/20 text-[#dae2fd] border-[#2563eb]/50"
                    : "bg-slate-950/40 text-slate-500 border-white/5 hover:border-white/10"
                }`}
                title={`Filter detections matching '${cls}' labels`}
                id={`btn-toggle-class-${cls.replace(" ", "-")}`}
              >
                {isActive ? (
                  <CheckSquare className="w-3.5 h-3.5 text-[#4cd7f6]" />
                ) : (
                  <Square className="w-3.5 h-3.5 text-slate-600" />
                )}
                <span className="capitalize">{cls}</span>
              </button>
            );
          })}
        </div>
        <p className="text-[10px] font-mono text-slate-500 italic block pt-1">
          {allowedClasses.length === 0 
            ? "Showing all class categories under the model configuration weights."
            : `Showing specified classes: ${allowedClasses.join(", ")}.`}
        </p>
      </div>

    </div>
  );
}
