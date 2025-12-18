import express from "express";
import auth from "../middleware/auth.js";
import Reminder from "../models/Reminder.js";

const router = express.Router();

/** GET – logged-in user's reminders */
router.get("/", auth, async (req, res) => {
  try {
    const items = await Reminder.find({ userId: req.userId })
      .sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    console.error("GET reminders error:", err);
    res.status(500).json({ error: "Failed to fetch reminders" });
  }
});

/** POST – create reminder */
router.post("/", auth, async (req, res) => {
  try {
    const reminder = await Reminder.create({
      userId: req.userId,
      ...req.body,
    });
    res.status(201).json(reminder);
  } catch (err) {
    console.error("POST reminders error:", err);
    res.status(500).json({ error: "Failed to create reminder" });
  }
});

/** DELETE – remove reminder */
router.delete("/:id", auth, async (req, res) => {
  try {
    await Reminder.deleteOne({ _id: req.params.id, userId: req.userId });
    res.json({ msg: "Deleted" });
  } catch (err) {
    console.error("DELETE reminders error:", err);
    res.status(500).json({ error: "Failed to delete reminder" });
  }
});

export default router;
