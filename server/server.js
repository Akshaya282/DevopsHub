
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const projectRoutes = require("./routes/projectRoutes");
const deploymentRoutes = require("./routes/deploymentRoutes");
const incidentRoutes = require("./routes/incidentRoutes");
const webhookRoutes = require("./routes/webhookRoutes");
const statsRoutes = require("./routes/statsRoutes");
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/projects", projectRoutes);
app.use("/api/deployments", deploymentRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/webhooks", webhookRoutes);
app.use("/api/stats", statsRoutes);
// Health check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "DevOpsHub API is running",
  });
});

const PORT = process.env.PORT || 5000;

// Start server after database connection
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
