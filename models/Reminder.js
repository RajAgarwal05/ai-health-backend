import mongoose from "mongoose";

const reminderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    medicine: { type: String, required: true },
    dosage: { type: String },
    time: { type: String, required: true }, // "08:00"
    frequency: {
      type: String,
      enum: ["once", "daily", "weekly"],
      default: "daily",
    },
    notes: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model("Reminder", reminderSchema);
