
const mongoose = require("mongoose");

const deploymentSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: [true, "Project is required"],
    },

    environment: {
      type: String,
      enum: ["development", "staging", "production"],
      required: [true, "Environment is required"],
    },

    version: {
      type: String,
      required: [true, "Deployment version is required"],
      trim: true,
    },

    status: {
      type: String,
      enum: ["pending", "success", "failed", "rolled-back"],
      default: "pending",
    },

    triggeredBy: {
      type: String,
      required: [true, "Triggered by is required"],
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Deployment", deploymentSchema);
