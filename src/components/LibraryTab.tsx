import React, { useState } from "react";
import { Search, Calendar, ChevronRight, Archive, Eye, Trash2, BarChart3, Database } from "lucide-react";
import { LibraryItem, VisionObject } from "../types";

interface LibraryTabProps {
  items: LibraryItem[];
  onDeleteSnapshot: (id: string) => void;
  addLog: (level: "success" | "info" | "warning" | "error", category: string, message: string) => void;
}

export default function LibraryTab({ items, onDeleteSnapshot, addLog }: LibraryTabProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedItem, setSelectedItem] = useState<LibraryItem | null>(null);
  const [filterCamera, setFilterCamera] = useState("all");

  // Filtering list logic
  const filteredItems = items.filter((item) => {
    const matchesSearch = item.camera.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.objects.some((obj) => obj.label.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCamera = filterCamera === "all" || item.camera.includes(filterCamera);

    return matchesSearch && matchesCamera;
  });

  // Calculate high-fidelity stats
  const totalSnapshots = items.length;
  const avgAccuracy = items.length > 0 
    ? Math.round(items.reduce((acc, curr) => acc + curr.accuracy, 0) / items.length)
    : 0;

  // Flattened detected objects summary
  const objectCounts: Record<string, number> = {};
  items.forEach((item) => {
    item.objects.forEach((obj) => {
      objectCounts[obj.label] = (objectCounts[obj.label] || 0) + 1;
    });
  });

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onDeleteSnapshot(id);
    if (selectedItem?.id === id) {
      setSelectedItem(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
      
      {/* 1. Left Catalog Filtration Column */}
      <div className="lg:col-span-2 flex flex-col gap-4">
        
        {/* Search controls row */}
        <div className="bg-[#171f33]/80 rounded-2xl border border-white/5 p-4 backdrop-blur-lg flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search by label (e.g. car, pedestrian)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950/60 border border-white/5 hover:border-white/15 focus:border-[#4cd7f6]/80 focus:outline-none focus:ring-0 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 transition-colors"
              id="search-library"
            />
          </div>
          <div className="w-full sm:w-auto">
            <select
              value={filterCamera}
              onChange={(e) => setFilterCamera(e.target.value)}
              className="w-full sm:w-auto bg-slate-950/60 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-[#4cd7f6]"
              id="filter-camera-select"
            >
              <option value="all">All Camera Sources</option>
              <option value="CAM_042">CAM_042 (City Street)</option>
              <option value="CAM_081">CAM_081 (Smart Warehouse)</option>
              <option value="CAM_102">CAM_102 (Retail Corridor)</option>
              <option value="CAM_115">CAM_115 (Robotics Lab)</option>
              <option value="Uploaded">Static Uploads</option>
            </select>
          </div>
        </div>

        {/* Catalog list grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredItems.map((item) => {
            const dateStr = item.timestamp;
            return (
              <div
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className={`group rounded-2xl border bg-[#171f33]/80 hover:bg-[#1c263e] overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.01] flex flex-col shadow-lg select-none ${
                  selectedItem?.id === item.id ? "border-[#4cd7f6] ring-1 ring-[#4cd7f6]/30" : "border-white/5"
                }`}
              >
                {/* Visual Thumbnail */}
                <div className="relative h-44 bg-slate-950 overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.camera}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-slate-300 text-[10px] font-mono font-bold tracking-wider px-2 py-1 rounded">
                    {item.model}
                  </div>
                  
                  {/* Bounding count badge */}
                  <div className="absolute bottom-3 right-3 bg-[#4cd7f6] text-black font-mono font-semibold text-[10px] px-2 py-0.5 rounded shadow">
                    {item.objects.length} bounding labels
                  </div>
                </div>

                {/* Details Footer */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[9.5px]">
                      <Calendar className="w-3 h-3 text-[#31f483]" />
                      <span>{dateStr}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-white tracking-wide truncate">
                      {item.camera}
                    </h3>
                  </div>

                  {/* Labeled categories preview list */}
                  <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-white/5">
                    {Array.from(new Set(item.objects.map((o) => o.label))).slice(0, 3).map((lbl) => (
                      <span
                        key={lbl}
                        className="text-[9px] font-mono bg-white/5 border border-white/5 text-slate-300 px-2 py-0.5 rounded capitalize"
                      >
                        {lbl}
                      </span>
                    ))}
                    {Array.from(new Set(item.objects.map((o) => o.label))).length > 3 && (
                      <span className="text-[9px] font-mono text-slate-500 px-1 pt-0.5">
                        +{Array.from(new Set(item.objects.map((o) => o.label))).length - 3} more
                      </span>
                    )}

                    {/* Trash Button */}
                    <button
                      onClick={(e) => handleDelete(item.id, e)}
                      className="ml-auto p-1 text-slate-500 hover:text-rose-400 rounded hover:bg-white/5 transition-all"
                      title="Erase snapshot record"
                      id={`btn-del-library-${item.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredItems.length === 0 && (
            <div className="col-span-full bg-[#131b2e]/40 rounded-2xl border border-dashed border-white/10 p-12 text-center text-slate-500 space-y-2">
              <Archive className="w-12 h-12 text-slate-600 mx-auto" />
              <p className="text-slate-400 font-semibold text-sm">No items match your criteria</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                Try capturing active frames on the 'Live' tab, or expanding your query search to identify specific classifications.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 2. Right Analytic Overview and Interactive Inspector */}
      <div className="flex flex-col gap-6">
        
        {/* Rapid summary metrics */}
        <div className="bg-[#171f33]/80 rounded-2xl border border-white/5 p-5 backdrop-blur-lg flex flex-col gap-4 shadow-xl">
          <h2 className="text-sm font-bold text-slate-400 font-mono tracking-widest text-[10px] uppercase border-b border-white/5 pb-2">
            AI ARCHIVE METRICS
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-black/30 p-4 rounded-xl border border-white/5 text-center">
              <span className="text-[10px] font-mono text-slate-400 block">SNAPSHOTS</span>
              <span className="text-2xl font-bold font-mono text-[#4cd7f6]">{totalSnapshots}</span>
            </div>
            <div className="bg-black/30 p-4 rounded-xl border border-white/5 text-center">
              <span className="text-[10px] font-mono text-slate-400 block">AVG ACCURACY</span>
              <span className="text-2xl font-bold font-mono text-[#31f483]">{avgAccuracy}%</span>
            </div>
          </div>

          {/* Quick inline bar charts for object class aggregates */}
          <div className="space-y-2.5 pt-2">
            <h3 className="text-xs font-mono text-slate-400 font-semibold flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5 text-[#d2bbff]" />
              Object Counts Density
            </h3>
            <div className="space-y-2">
              {Object.entries(objectCounts).slice(0, 5).map(([label, count]) => {
                const percentage = Math.round((count / items.reduce((acc, curr) => acc + curr.objects.length, 0)) * 100) || 0;
                return (
                  <div key={label} className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono text-slate-300">
                      <span className="capitalize">{label}</span>
                      <span className="text-slate-400">{count} occurrences ({percentage}%)</span>
                    </div>
                    {/* Progress tracking line */}
                    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-[#4cd7f6] rounded-full"
                        style={{ width: `${Math.max(4, percentage)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              {Object.keys(objectCounts).length === 0 && (
                <p className="text-[11px] text-slate-500 italic block py-2 text-center text-slate-400 font-mono">
                  Waiting for spatial indexing capture...
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Inspection Panel when item is clicked */}
        <div className="bg-[#171f33]/80 rounded-2xl border border-white/5 p-5 backdrop-blur-lg flex flex-col gap-4 shadow-xl">
          <h2 className="text-sm font-bold text-slate-400 font-mono tracking-widest text-[10px] uppercase border-b border-white/5 pb-2">
            SPATIAL OBJ INSPECTOR
          </h2>
          {selectedItem ? (
            <div className="space-y-4">
              <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-900 border border-white/10 shadow-lg">
                <img
                  src={selectedItem.imageUrl}
                  alt={selectedItem.camera}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />

                {/* Overlaid bounding boxes for inspector selection */}
                {selectedItem.objects.map((obj) => (
                  <div
                    key={obj.id}
                    className="absolute border"
                    style={{
                      top: `${obj.box[0]}%`,
                      left: `${obj.box[1]}%`,
                      height: `${obj.box[2] - obj.box[0]}%`,
                      width: `${obj.box[3] - obj.box[1]}%`,
                      borderColor: obj.label === "car" ? "#4cd7f6" : obj.label === "pedestrian" ? "#31f483" : "#d2bbff",
                    }}
                  />
                ))}
              </div>

              {/* Inspector stats */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">CAMERA REGION:</span>
                  <span className="text-white font-semibold">{selectedItem.camera}</span>
                </div>
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">DATETIME:</span>
                  <span className="text-white font-semibold">{selectedItem.timestamp}</span>
                </div>
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">ALGORITHM CORE:</span>
                  <span className="text-white font-semibold">{selectedItem.model}</span>
                </div>
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">OVERALL PRECISION:</span>
                  <span className="text-[#31f483] font-bold">{selectedItem.accuracy}%</span>
                </div>
              </div>

              {/* List of elements inside image */}
              <div className="space-y-1.5 pt-2">
                <span className="text-[10px] font-mono tracking-wider text-slate-400 font-bold block uppercase pb-1">
                  DETECTION METADATA LIST ({selectedItem.objects.length})
                </span>
                <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                  {selectedItem.objects.map((obj, i) => (
                    <div 
                      key={obj.id || i}
                      className="bg-black/30 px-3 py-1.5 rounded-lg border border-white/5 flex items-center justify-between text-xs font-mono text-slate-300"
                    >
                      <div className="flex items-center gap-2">
                        <span 
                          className="w-1.5 h-1.5 rounded-full"
                          style={{
                            backgroundColor: obj.label === "car" ? "#4cd7f6" : obj.label === "pedestrian" ? "#31f483" : "#d2bbff"
                          }}
                        />
                        <span className="capitalize">{obj.label}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-500 text-[10px]" title="Normalized box Coordinates percentage">
                          [{Math.round(obj.box[0])},{Math.round(obj.box[1])},{Math.round(obj.box[2])},{Math.round(obj.box[3])}]
                        </span>
                        <span className="text-[#4cd7f6] font-bold">{obj.confidence}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 text-slate-500 bg-slate-900/40 rounded-xl border border-dashed border-white/5">
              <Eye className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-xs font-mono text-slate-400 uppercase">Awaiting Selection</p>
              <p className="text-[11px] text-slate-500 max-w-[180px] mx-auto mt-1 leading-normal">
                Click any thumbnail on the left to activate physical spatial logs.
              </p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
