import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";




dotenv.config();
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB error", err));

const app = express();
app.use(cors({
  origin:"*",
}));
import authRoutes from "./routes/auth.js";
app.use(express.json());

app.use("/api/auth", authRoutes);
import historyRoutes from "./routes/history.js";

app.use("/api/history", historyRoutes);
import reminderRoutes from "./routes/reminders.js";

app.use("/api/reminders", reminderRoutes);

import axios from "axios";

app.post("/api/symptoms", async (req, res) => {
  try {
    const { symptom } = req.body;

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are a helpful medical assistant. Give simple advice and tell when to see a doctor."
          },
          {
            role: "user",
            content: symptom
          }
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const reply = response.data.choices[0].message.content;

    res.json({ reply });

  } catch (err) {
    console.error("🔥 OPENROUTER ERROR:", err.response?.data || err.message);
    res.status(500).json({
      reply: "⚠️ AI error aa gaya"
    });
  }
});

const DATA_DIR = path.resolve("./data");
const HISTORY_FILE = path.join(DATA_DIR, "history.json");

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(HISTORY_FILE)) fs.writeFileSync(HISTORY_FILE, "[]", "utf8");
}
ensureDataFile();

function readHistory() {
  try {
    return JSON.parse(fs.readFileSync(HISTORY_FILE, "utf8"));
  } catch {
    return [];
  }
}
function writeHistory(data) {
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(data, null, 2));
}



app.get("/api/history", (req, res) => {
  const { type } = req.query;
  let all = readHistory().sort((a, b) => b.createdAt - a.createdAt);
  if (type) all = all.filter((x) => x.type === type);
  res.json(all);
});

// CREATE
app.post("/api/history", (req, res) => {
  const { type, title, details, fromDate, toDate, dosage, frequency } = req.body;
  if (!type || !title) return res.status(400).json({ error: "type and title are required" });

  const allowed = ["condition", "allergy", "medication", "surgery"];
  if (!allowed.includes(type)) return res.status(400).json({ error: "invalid type" });

  const item = {
    id: Date.now().toString(),
    type,
    title: String(title).trim(),
    details: String(details || "").trim(),
    fromDate: fromDate || null,
    toDate: toDate || null,
    dosage: dosage || null,
    frequency: frequency || null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  const all = readHistory();
  all.push(item);
  writeHistory(all);
  res.status(201).json(item);
});

// UPDATE
app.put("/api/history/:id", (req, res) => {
  const { id } = req.params;
  const all = readHistory();
  const idx = all.findIndex((x) => x.id === id);
  if (idx === -1) return res.status(404).json({ error: "not found" });

  const payload = req.body || {};
  const allowed = ["type", "title", "details", "fromDate", "toDate", "dosage", "frequency"];
  for (const k of allowed) {
    if (payload[k] !== undefined) all[idx][k] = payload[k];
  }
  all[idx].updatedAt = Date.now();
  writeHistory(all);
  res.json(all[idx]);
});

// DELETE
app.delete("/api/history/:id", (req, res) => {
  const { id } = req.params;
  const all = readHistory();
  const next = all.filter((x) => x.id !== id);
  if (next.length === all.length) return res.status(404).json({ error: "not found" });
  writeHistory(next);
  res.json({ ok: true });
});
// --- Medicine Reminder Routes ---
// import fs from "fs";
// import path from "path";

const REM_FILE = path.resolve("./data/reminders.json");
if (!fs.existsSync("./data")) fs.mkdirSync("./data");
if (!fs.existsSync(REM_FILE)) fs.writeFileSync(REM_FILE, "[]");

function readReminders() {
  return JSON.parse(fs.readFileSync(REM_FILE, "utf8"));
}
function writeReminders(data) {
  fs.writeFileSync(REM_FILE, JSON.stringify(data, null, 2));
}

// Get all reminders
app.get("/api/reminders", (req, res) => {
  res.json(readReminders());
});

// Create new reminder
app.post("/api/reminders", (req, res) => {
  const { medicine, time, notes } = req.body;
  if (!medicine || !time) return res.status(400).json({ error: "medicine and time required" });
  const all = readReminders();
  const newItem = {
    id: Date.now().toString(),
    medicine,
    time,
    notes: notes || "",
    createdAt: Date.now(),
  };
  all.push(newItem);
  writeReminders(all);
  res.status(201).json(newItem);
});

// Delete reminder
app.delete("/api/reminders/:id", (req, res) => {
  const { id } = req.params;
  let all = readReminders();
  const next = all.filter((r) => r.id !== id);
  writeReminders(next);
  res.json({ ok: true });
});


const PORT = process.env.PORT || 5000;
// app.post("/api/symptoms", (req, res) => {
//   try {
//     console.log("Incoming:", req.body);

//     const { symptom } = req.body;

//     if (!symptom) {
//       return res.status(400).json({
//         reply: "Please enter symptoms"
//       });
//     }

//     const reply = `Based on "${symptom}", it seems like a mild issue. Stay hydrated and rest.`;

//     res.json({ reply });

//   } catch (err) {
//     console.error("ERROR:", err);
//     res.status(500).json({
//       reply: "Server error"
//     });
//   }
// });

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

