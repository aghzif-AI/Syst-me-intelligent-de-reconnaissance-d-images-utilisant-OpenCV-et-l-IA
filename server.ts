import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up larger limits for base64 uploads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Lazy init GoogleGenAI
let ai: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return ai;
}

// 1. Health API
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!process.env.GEMINI_API_KEY,
  });
});

// 2. Real-time vision analysis endpoint using Gemini
app.post("/api/vision/analyze", async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: "Missing required 'image' (base64 string) in request body." });
    }

    // Isolate base64 data and mime type
    let base64Data = image;
    let mimeType = "image/jpeg";

    if (image.includes(";base64,")) {
      const parts = image.split(";base64,");
      const match = parts[0].match(/data:(.*?)$/);
      if (match) {
        mimeType = match[1];
      }
      base64Data = parts[1];
    }

    const client = getGeminiClient();

    if (!client) {
      console.log("No GEMINI_API_KEY provided. Falling back to high-fidelity server simulation.");
      // Return simulated bounding boxes if credentials are not configured
      return res.json({
        simulated: true,
        objects: [
          { label: "car", box: [35, 10, 80, 55], confidence: 94 },
          { label: "pedestrian", box: [45, 65, 85, 78], confidence: 88 },
          { label: "traffic light", box: [15, 45, 28, 52], confidence: 91 },
        ],
      });
    }

    // Prepare content parts for Gemini 3.5 Flash
    const imagePart = {
      inlineData: {
        data: base64Data,
        mimeType,
      },
    };

    const textPrompt = {
      text: "Scan the input image with precision. Identify and capture the key objects (examples: car, pedestrian, truck, bicycle, traffic light, laptop, backpack, eyeglasses, pet, plant, bottle). For each object, provide:\n" +
        "1. A direct, standard label (lowercase, e.g., 'car')\n" +
        "2. The bounding box normalized coordinates in percentage representation [ymin, xmin, ymax, xmax] relative to the overall image dimensions, where (0,0) is top-left and (100,100) is bottom-right\n" +
        "3. A realistic confidence value indicating probability between 0 and 100\n\n" +
        "Focus on primary high-contrast foreground objects. Try to bound them accurately."
    };

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPrompt] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            objects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  box: {
                    type: Type.ARRAY,
                    items: { type: Type.NUMBER },
                    description: "Bounding box coordinates: [ymin, xmin, ymax, xmax] as values representing percentage from 0 to 100."
                  },
                  confidence: { type: Type.NUMBER }
                },
                required: ["label", "box", "confidence"]
              }
            }
          },
          required: ["objects"]
        }
      }
    });

    const parsedResponse = JSON.parse(response.text || '{"objects":[]}');
    res.json({
      simulated: false,
      objects: parsedResponse.objects || [],
    });

  } catch (error: any) {
    console.error("Gemini Vision processing error:", error);
    res.status(500).json({
      error: "Failed to process image with Gemini Vision.",
      details: error.message || error,
    });
  }
});

// Setup dev vs production bundle environment
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[VisionOS Pro] Backend server booting up on http://0.0.0.0:${PORT}`);
  });
}

start();
