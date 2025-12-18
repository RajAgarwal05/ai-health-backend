import express from "express";
import auth from "../middleware/auth.js";
import History from "../models/History.js";

const router = express.Router();

/**
 * GET history (with optional type filter)
 */
router.get("/", auth, async (req, res) => {
  try {
    const filter = { userId: req.userId };
    if (req.query.type) filter.type = req.query.type;

    const items = await History.find(filter).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    console.error("GET history error:", err);
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

/**
 * CREATE history
 */
router.post("/", auth, async (req, res) => {
  try {
    const item = await History.create({
      userId: req.userId,
      ...req.body,
    });
    res.status(201).json(item);
  } catch (err) {
    console.error("POST history error:", err);
    res.status(500).json({ error: "Failed to create history" });
  }
});

/**
 * UPDATE history
 */
router.put("/:id", auth, async (req, res) => {
  try {
    const updated = await History.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    console.error("PUT history error:", err);
    res.status(500).json({ error: "Failed to update history" });
  }
});

/**
 * DELETE history
 */
router.delete("/:id", auth, async (req, res) => {
  try {
    await History.deleteOne({ _id: req.params.id, userId: req.userId });
    res.json({ msg: "Deleted" });
  } catch (err) {
    console.error("DELETE history error:", err);
    res.status(500).json({ error: "Failed to delete history" });
  }
});

export default router;
