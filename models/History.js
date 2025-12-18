import mongoose from "mongoose";

const historySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["condition", "allergy", "medication", "surgery"],
      required: true,
    },
    title: { type: String, required: true },
    details: String,
    fromDate: String,
    toDate: String,
    dosage: String,
    frequency: String,
  },
  { timestamps: true }
);

export default mongoose.model("History", historySchema);
