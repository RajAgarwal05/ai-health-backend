app.use(express.json()); // 🔴 MUST

app.post("/api/symptoms", (req, res) => {
  try {
    console.log("Incoming body:", req.body); // debug

    const { symptom } = req.body;

    if (!symptom) {
      return res.status(400).json({
        reply: "Please provide symptoms"
      });
    }

    // simple dummy AI response
    const reply = `Based on your symptom (${symptom}), it might be a mild issue. Stay hydrated and rest.`;

    res.json({ reply });

  } catch (error) {
    console.error("🔥 ERROR:", error);
    res.status(500).json({
      reply: "Server error occurred"
    });
  }
});