import { VideoSource, LogEntry, LibraryItem } from "./types";

export const CAMERA_SOURCES: VideoSource[] = [
  {
    id: "CAM_042",
    name: "CAM_042 (City Street Intersection)",
    description: "Nocturnal urban traffic flows. Dynamic object classification active.",
    url: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1200&q=80",
    simulatedObjects: [
      {
        label: "car",
        box: [40, 20, 78, 55],
        confidence: 98,
        speedX: 0.15,
        speedY: 0.05,
        minX: 10,
        maxX: 75,
        minY: 30,
        maxY: 85,
      },
      {
        label: "pedestrian",
        box: [48, 70, 83, 79],
        confidence: 94,
        speedX: -0.06,
        speedY: 0.02,
        minX: 60,
        maxX: 85,
        minY: 45,
        maxY: 85,
      },
      {
        label: "car",
        box: [35, 58, 62, 78],
        confidence: 86,
        speedX: 0.12,
        speedY: -0.04,
        minX: 45,
        maxX: 85,
        minY: 25,
        maxY: 75,
      },
      {
        label: "traffic light",
        box: [15, 45, 28, 52],
        confidence: 99,
        speedX: 0,
        speedY: 0,
        minX: 45,
        maxX: 45,
        minY: 15,
        maxY: 15,
      }
    ],
  },
  {
    id: "CAM_081",
    name: "CAM_081 (Smart Warehouse Floor)",
    description: "Autonomous logistical sorting center. Safety metrics overlay.",
    url: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80",
    simulatedObjects: [
      {
        label: "truck",
        box: [25, 40, 68, 85],
        confidence: 97,
        speedX: 0.02,
        speedY: 0.0,
        minX: 35,
        maxX: 50,
        minY: 25,
        maxY: 25,
      },
      {
        label: "backpack",
        box: [70, 22, 85, 34],
        confidence: 91,
        speedX: 0.03,
        speedY: -0.03,
        minX: 15,
        maxX: 40,
        minY: 65,
        maxY: 85,
      },
      {
        label: "pedestrian",
        box: [55, 18, 88, 38],
        confidence: 95,
        speedX: 0.04,
        speedY: -0.02,
        minX: 10,
        maxX: 55,
        minY: 50,
        maxY: 90,
      }
    ],
  },
  {
    id: "CAM_102",
    name: "CAM_102 (Retail Smart Corridor)",
    description: "Self-checkout zone and product aisle analysis. Heatmap generation ready.",
    url: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80",
    simulatedObjects: [
      {
        label: "pedestrian",
        box: [25, 35, 82, 58],
        confidence: 93,
        speedX: 0.05,
        speedY: 0.02,
        minX: 15,
        maxX: 75,
        minY: 20,
        maxY: 85,
      },
      {
        label: "backpack",
        box: [52, 42, 65, 55],
        confidence: 81,
        speedX: 0.05,
        speedY: 0.02,
        minX: 22,
        maxX: 82,
        minY: 47,
        maxY: 68,
      },
      {
        label: "bottle",
        box: [38, 76, 52, 82],
        confidence: 90,
        speedX: 0.00,
        speedY: 0.00,
        minX: 76,
        maxX: 76,
        minY: 38,
        maxY: 38,
      }
    ],
  },
  {
    id: "CAM_115",
    name: "CAM_115 (Robotics Innovation Lab)",
    description: "Precision spatial diagnostics and arm orientation vectoring.",
    url: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80",
    simulatedObjects: [
      {
        label: "laptop",
        box: [60, 45, 85, 75],
        confidence: 99,
        speedX: -0.01,
        speedY: 0.01,
        minX: 40,
        maxX: 55,
        minY: 58,
        maxY: 87,
      },
      {
        label: "pedestrian",
        box: [30, 15, 85, 42],
        confidence: 94,
        speedX: 0.08,
        speedY: 0.00,
        minX: 5,
        maxX: 80,
        minY: 30,
        maxY: 85,
      },
      {
        label: "bottle",
        box: [58, 78, 70, 84],
        confidence: 87,
        speedX: 0,
        speedY: 0,
        minX: 78,
        maxX: 78,
        minY: 58,
        maxY: 58,
      }
    ],
  },
];

export const INITIAL_LOGS: LogEntry[] = [
  {
    id: "log_1",
    timestamp: "10:44:33",
    level: "info",
    category: "SYSTEM",
    message: "Silicon Vision Core successfully initialized over web context."
  },
  {
    id: "log_2",
    timestamp: "10:44:34",
    level: "success",
    category: "CUDA",
    message: "Edge GPU accelerator linked. Hardware profile loaded: Jetson AGX Orin."
  },
  {
    id: "log_3",
    timestamp: "10:44:35",
    level: "info",
    category: "MODEL",
    message: "Precompiled YOLOv8 weights loaded securely from local caching layer."
  },
  {
    id: "log_4",
    timestamp: "10:44:37",
    level: "info",
    category: "NETWORK",
    message: "Synchronized telemetry feed with active vision rails on port 3000."
  }
];

export const MOCK_LIBRARY_ITEMS: LibraryItem[] = [
  {
    id: "lib_001",
    timestamp: "2026-05-23 10:22:15",
    camera: "CAM_042 (City Street)",
    imageUrl: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=400&q=80",
    model: "YOLOv8 - Realtime",
    accuracy: 94.5,
    objects: [
      { id: "o1", label: "car", box: [38, 15, 75, 48], confidence: 98, color: "#2563eb" },
      { id: "o2", label: "car", box: [42, 52, 68, 74], confidence: 91, color: "#2563eb" },
      { id: "o3", label: "pedestrian", box: [50, 78, 85, 87], confidence: 94, color: "#4cd7f6" }
    ]
  },
  {
    id: "lib_002",
    timestamp: "2026-05-23 09:15:40",
    camera: "CAM_081 (Smart Warehouse)",
    imageUrl: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=400&q=80",
    model: "YOLOv8 - Large",
    accuracy: 96.2,
    objects: [
      { id: "o4", label: "truck", box: [20, 35, 70, 88], confidence: 97, color: "#d2bbff" },
      { id: "o5", label: "pedestrian", box: [62, 10, 92, 28], confidence: 95, color: "#4cd7f6" }
    ]
  },
  {
    id: "lib_003",
    timestamp: "2026-05-22 18:41:02",
    camera: "CAM_102 (Retail Corridor)",
    imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80",
    model: "SSD-MobileNet",
    accuracy: 89.1,
    objects: [
      { id: "o6", label: "pedestrian", box: [21, 30, 80, 52], confidence: 93, color: "#4cd7f6" },
      { id: "o7", label: "bottle", box: [40, 75, 55, 80], confidence: 88, color: "#31f483" }
    ]
  }
];

export const ROADMAP_NODES = [
  {
    id: "node-1",
    title: "1. Core Vision Pipeline",
    status: "completed",
    date: "Q1 2026",
    description: "Assembled underlying hardware rendering systems using HTML Canvas overlay algorithms.",
    metrics: "FPS Core: >120 FPS, Latency: 4ms"
  },
  {
    id: "node-2",
    title: "2. YOLOv8 Acceleration",
    status: "completed",
    date: "Q2 2026",
    description: "Embedded GPU TensorRT serialization optimization for high-density neural streaming.",
    metrics: "Inference reduction: -42% ms"
  },
  {
    id: "node-3",
    title: "3. Large Language Vision Model",
    status: "completed",
    date: "May 2026",
    description: "Engineered back-end proxy with Gemini-3.5-Flash for advanced zero-shot spatial tagging.",
    metrics: "Accuracy: 98.9% (Zero-Shot)"
  },
  {
    id: "node-4",
    title: "4. Multi-Streams Ingress Orchestration",
    status: "active",
    date: "Active Phase",
    description: "Developing custom RTSP multiplexers to handle over 16 industrial camera lanes in parallel.",
    metrics: "Ingestion Limit: 1.2 GB/sec stream"
  },
  {
    id: "node-5",
    title: "5. Edge TPU Deployment Export",
    status: "upcoming",
    date: "Q3 2026",
    description: "Configuring lightweight exports for Google Coral Edge, Raspberry Pi 5 Hailo, and Jetson Nano hardware.",
    metrics: "Weight quantization: INT8"
  },
  {
    id: "node-6",
    title: "6. Thermal Spatial Integration",
    status: "upcoming",
    date: "Q4 2026",
    description: "Designing support for dual optical/infrared sensor correlation and threat-level thermal zoning.",
    metrics: "Precision range: ±0.1°C"
  }
];
