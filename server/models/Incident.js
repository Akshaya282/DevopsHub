

const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Incident title is required"],
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Incident description is required"],
      trim: true,
    },

    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: [true, "Project is required"],
    },

    deployment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Deployment",
      default: null,
    },

    // Unique key for automatically generated webhook incidents.
    webhookKey: {
      type: String,
      default: null,
    },

    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },

    status: {
      type: String,
      enum: ["open", "investigating", "resolved"],
      default: "open",
    },

    updates: [
      {
        message: {
          type: String,
          required: true,
          trim: true,
        },

        updatedBy: {
          type: String,
          required: true,
          trim: true,
        },

        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

// Prevent duplicate webhook incidents for the same key.
// Multiple manually created incidents can still have null webhookKey.
incidentSchema.index(
  { webhookKey: 1 },
  {
    unique: true,
    partialFilterExpression: {
      webhookKey: { $type: "string" },
    },
  }
);

module.exports = mongoose.model("Incident", incidentSchema);
