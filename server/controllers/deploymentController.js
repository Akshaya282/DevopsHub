

const Deployment = require("../models/Deployment");
const Project = require("../models/Project");
const Incident = require("../models/Incident");

// @desc    Get all deployments with optional filters
// @route   GET /api/deployments
const getDeployments = async (req, res) => {
  try {
    const filters = {};

    // Filter by environment
    if (req.query.environment) {
      filters.environment = req.query.environment;
    }

    // Filter by deployment status
    if (req.query.status) {
      filters.status = req.query.status;
    }

    // Filter by project ID
    if (req.query.project) {
      filters.project = req.query.project;
    }

    const deployments = await Deployment.find(filters)
      .populate("project", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: deployments.length,
      data: deployments,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Create a deployment
// @route   POST /api/deployments
const createDeployment = async (req, res) => {
  try {
    const { project, environment, version, status, triggeredBy } = req.body;

    // Check whether the project exists
    const existingProject = await Project.findById(project);

    if (!existingProject) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    const deployment = await Deployment.create({
      project,
      environment,
      version,
      status,
      triggeredBy,
    });

    const populatedDeployment = await deployment.populate(
      "project",
      "name"
    );

    return res.status(201).json({
      success: true,
      data: populatedDeployment,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get a single deployment
// @route   GET /api/deployments/:id
const getDeploymentById = async (req, res) => {
  try {
    const deployment = await Deployment.findById(req.params.id)
      .populate("project", "name");

    if (!deployment) {
      return res.status(404).json({
        success: false,
        message: "Deployment not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: deployment,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid deployment ID",
    });
  }
};

// @desc    Update a deployment
// @route   PUT /api/deployments/:id
const updateDeployment = async (req, res) => {
  try {
    const { environment, version, status, triggeredBy } = req.body;

    const deployment = await Deployment.findByIdAndUpdate(
      req.params.id,
      { environment, version, status, triggeredBy },
      { new: true, runValidators: true }
    ).populate("project", "name");

    if (!deployment) {
      return res.status(404).json({
        success: false,
        message: "Deployment not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: deployment,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete a deployment
// @route   DELETE /api/deployments/:id
const deleteDeployment = async (req, res) => {
  const session = await Deployment.startSession();

  try {
    await session.withTransaction(async () => {
      // 1. Find the deployment
      const deployment = await Deployment.findById(req.params.id)
        .session(session);

      if (!deployment) {
        const error = new Error("Deployment not found");
        error.statusCode = 404;
        throw error;
      }

      // 2. Clear references in related incidents
      await Incident.updateMany(
        { deployment: deployment._id },
        { $set: { deployment: null } },
        { session }
      );

      // 3. Delete the deployment
      await Deployment.findByIdAndDelete(deployment._id)
        .session(session);
    });

    return res.status(200).json({
      success: true,
      message:
        "Deployment deleted successfully. Related incident references were cleared.",
    });
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.message,
    });
  } finally {
    await session.endSession();
  }
};

module.exports = {
  getDeployments,
  createDeployment,
  getDeploymentById,
  updateDeployment,
  deleteDeployment,
};
