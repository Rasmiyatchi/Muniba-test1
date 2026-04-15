import express from "express";
import { createServer as createViteServer } from "vite";
import multer from "multer";
import path from "path";
import fs from "fs";
import OpenAI from "openai";

const upload = multer({ storage: multer.memoryStorage() });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Mock Patient Data
  const patients = [
    { id: "P-1001", name: "Sarah Jenkins", age: 54, sex: "Ayol", diseaseDuration: 5, risk: "Yuqori", larsenScore: 3.2 },
    { id: "P-1002", name: "Michael Chen", age: 61, sex: "Erkak", diseaseDuration: 8, risk: "O'rtacha", larsenScore: 2.1 },
    { id: "P-1003", name: "Elena Rodriguez", age: 47, sex: "Ayol", diseaseDuration: 2, risk: "Past", larsenScore: 1.0 },
  ];

  app.get("/api/patients", (req, res) => {
    res.json(patients);
  });

  app.get("/api/patients/:id", (req, res) => {
    const patient = patients.find(p => p.id === req.params.id);
    if (patient) {
      res.json(patient);
    } else {
      res.status(404).json({ error: "Patient not found" });
    }
  });

  app.get("/api/patients/:id/predictions", (req, res) => {
    // Mock AI Prediction Data
    res.json({
      currentStage: 3,
      progressionProbability: 0.87,
      riskClassification: "Yuqori",
      larsenScore: 3.2,
      jointScores: {
        MCP: [2, 3, 3, 2, 1],
        PIP: [1, 2, 2, 1, 0],
        DIP: [0, 1, 0, 0, 0],
        Wrist: 3
      },
      trajectory: [
        { month: 0, score: 3.2 },
        { month: 12, score: 3.8 },
        { month: 24, score: 4.3 },
        { month: 36, score: 4.7 }
      ]
    });
  });

  app.get("/api/patients/:id/history", (req, res) => {
    // Mock historical assessments
    res.json([
      { id: "h1", date: "2026-02-15", larsenScore: 3.2, risk: "Yuqori", painLevel: 6, stiffness: 45, notes: "Ertalabki qotib qolish davomiyligi oshgan. MKF bo'g'imlarida shish." },
      { id: "h2", date: "2025-08-20", larsenScore: 2.8, risk: "O'rtacha", painLevel: 5, stiffness: 30, notes: "Holat barqaror. Asosiy davolash davom ettirilmoqda." },
      { id: "h3", date: "2025-02-10", larsenScore: 2.5, risk: "O'rtacha", painLevel: 4, stiffness: 20, notes: "Yangi davolash rejasiga ijobiy reaksiya." },
      { id: "h4", date: "2024-08-05", larsenScore: 2.1, risk: "Past", painLevel: 3, stiffness: 15, notes: "Dastlabki tashxis va AI tahlili." },
    ]);
  });

  app.post("/api/upload", upload.array("images"), async (req, res) => {
    try {
      const files = req.files as Express.Multer.File[];
      
      if (!files || files.length === 0) {
        return res.status(400).json({ error: "Hech qanday rasm yuklanmadi" });
      }

      if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({ error: "OPENAI_API_KEY topilmadi. Iltimos, sozlamalardan API kalitni kiriting." });
      }

      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      
      const imageContents = files.map(file => ({
        type: "image_url" as const,
        image_url: {
          url: `data:${file.mimetype};base64,${file.buffer.toString("base64")}`
        }
      }));

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `Siz tajribali revmatolog sun'iy intellektisiz. Bemorning qo'l rasmlarini tahlil qilib, Revmatoid Artrit belgilarini aniqlang. 
            Larsen balini (0.0 dan 5.0 gacha), rivojlanish xavfini ("Past", "O'rtacha", "Yuqori") va bo'g'imlar holatini baholang.
            Faqat quyidagi JSON formatida javob qaytaring:
            {
              "quality": "Yaxshi" | "O'rtacha" | "Yomon",
              "detectedJoints": number,
              "ulnarDeviationAngle": number,
              "larsenScoreEstimate": number,
              "riskClassification": "Past" | "O'rtacha" | "Yuqori",
              "jointScores": {
                "MCP": [number, number, number, number, number],
                "PIP": [number, number, number, number, number],
                "DIP": [number, number, number, number, number],
                "Wrist": number
              },
              "analysisText": "Batafsil tahlil matni (o'zbek tilida)"
            }`
          },
          {
            role: "user",
            content: [
              { type: "text", text: "Iltimos, ushbu qo'l rasmlarini tahlil qiling va kasallik holatini aniqlang." },
              ...imageContents
            ]
          }
        ],
        response_format: { type: "json_object" }
      });

      const resultText = response.choices[0].message.content;
      const analysis = JSON.parse(resultText || "{}");

      res.json({
        success: true,
        message: "Rasmlar muvaffaqiyatli tahlil qilindi",
        analysis
      });
    } catch (error) {
      console.error("OpenAI Error:", error);
      res.status(500).json({ error: "Rasmlarni tahlil qilishda xatolik yuz berdi" });
    }
  });

  app.post("/api/questionnaire", (req, res) => {
    // Mock questionnaire submission
    setTimeout(() => {
      res.json({
        success: true,
        message: "Questionnaire saved",
        clinicalScore: 45
      });
    }, 500);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
