
const Project = require("../models/Project");
const Deployment = require("../models/Deployment");
const Incident = require("../models/Incident");

// @desc    Get dashboard statistics
// @route   GET /api/stats
const getStats = async (req, res) => {
  try {
    // Calculate the start of the last 7 days (UTC).
    const today = new Date();
    const startDate = new Date(
      Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth(),
        today.getUTCDate() - 6
      )
    );

    const [
      totalProjects,
      activeProjects,
      totalDeployments,
      successfulDeployments,
      failedDeployments,
      pendingDeployments,
      totalIncidents,
      openIncidents,
      investigatingIncidents,
      deploymentActivity,
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ status: "active" }),
      Deployment.countDocuments(),
      Deployment.countDocuments({ status: "success" }),
      Deployment.countDocuments({ status: "failed" }),
      Deployment.countDocuments({ status: "pending" }),
      Incident.countDocuments(),
      Incident.countDocuments({ status: "open" }),
      Incident.countDocuments({ status: "investigating" }),

      // Group deployments by creation date and current status.
      Deployment.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: {
              date: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$createdAt",
                  timezone: "UTC",
                },
              },
              status: "$status",
            },
            count: { $sum: 1 },
          },
        },
        {
          $sort: { "_id.date": 1 },
        },
      ]),
    ]);

    // Prepare seven days of data, including days with zero deployments.
    const dailyDeploymentTrend = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);
      date.setUTCDate(startDate.getUTCDate() + i);

      const dateKey = date.toISOString().slice(0, 10);

      const dayData = {
        date: dateKey,
        success: 0,
        failed: 0,
        pending: 0,
        rolledBack: 0,
      };

      deploymentActivity
        .filter((item) => item._id.date === dateKey)
        .forEach((item) => {
          if (item._id.status === "success") {
            dayData.success = item.count;
          } else if (item._id.status === "failed") {
            dayData.failed = item.count;
          } else if (item._id.status === "pending") {
            dayData.pending = item.count;
          } else if (item._id.status === "rolled-back") {
            dayData.rolledBack = item.count;
          }
        });

      dailyDeploymentTrend.push(dayData);
    }

    return res.status(200).json({
      success: true,
      data: {
        projects: {
          total: totalProjects,
          active: activeProjects,
        },
        deployments: {
          total: totalDeployments,
          successful: successfulDeployments,
          failed: failedDeployments,
          pending: pendingDeployments,
        },
        incidents: {
          total: totalIncidents,
          open: openIncidents,
          investigating: investigatingIncidents,
        },
        deploymentTrend: dailyDeploymentTrend,
      },
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve dashboard statistics.",
    });
  }
};

module.exports = { getStats };
