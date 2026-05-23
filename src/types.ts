export interface VisionObject {
  id: string;
  label: string;
  box: [number, number, number, number]; // [ymin, xmin, ymax, xmax] as percentage 0-100
  confidence: number; // 0 - 100
  color?: string; // custom hex color or tailwind class
}

export type DetectorModel = "yolov8-realtime" | "yolov8-large" | "ssd-mobilenet" | "gemini-3.5";

export interface VideoSource {
  id: string;
  name: string;
  description: string;
  url: string; // Dynamic simulated backdrop (Unsplash stock image matching the vibe)
  simulatedObjects: Array<{
    label: string;
    // Bounding box percentages [ymin, xmin, ymax, xmax]
    box: [number, number, number, number];
    confidence: number;
    // Motion speeds / vectors for simulation
    speedX: number;
    speedY: number;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  }>;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: "success" | "info" | "warning" | "error";
  message: string;
  category: string;
}

export interface LibraryItem {
  id: string;
  timestamp: string;
  camera: string;
  imageUrl: string;
  objects: VisionObject[];
  model: string;
  accuracy: number;
}

export type Tab = "live" | "library" | "roadmap";
