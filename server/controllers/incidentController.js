
const Incident = require("../models/Incident");
const Project = require("../models/Project");
const Deployment = require("../models/Deployment");

// @desc    Get all incidents with optional filters
// @route   GET /api/incidents
const getIncidents = async (req, res) => {
  try {
    const filters = {};

    if (req.query.severity) {
      filters.severity = req.query.severity;
    }

    if (req.query.status) {
      filters.status = req.query.status;
    }

    if (req.query.project) {
      filters.project = req.query.project;
    }

    const incidents = await Incident.find(filters)
      .populate("project", "name")
      .populate("deployment", "version environment status")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: incidents.length,
      data: incidents,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Create a new incident
// @route   POST /api/incidents
const createIncident = async (req, res) => {
  try {
    const {
      title,
      description,
      project,
      deployment,
      severity,
      status,
    } = req.body;

    // Check whether the project exists
    const existingProject = await Project.findById(project);

    if (!existingProject) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // Check optional deployment reference
    if (deployment) {
      const existingDeployment = await Deployment.findById(deployment);

      if (!existingDeployment) {
        return res.status(404).json({
          success: false,
          message: "Deployment not found",
        });
      }

      // Ensure deployment belongs to the selected project
      if (existingDeployment.project.toString() !== project) {
        return res.status(400).json({
          success: false,
          message: "Deployment does not belong to this project",
        });
      }
    }

    const incident = await Incident.create({
      title,
      description,
      project,
      deployment: deployment || null,
      severity,
      status,
    });

    await incident.populate([
      { path: "project", select: "name" },
      { path: "deployment", select: "version environment status" },
    ]);

    res.status(201).json({
      success: true,
      data: incident,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get a single incident
// @route   GET /api/incidents/:id
const getIncidentById = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate("project", "name")
      .populate("deployment", "version environment status");

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    res.status(200).json({
      success: true,
      data: incident,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid incident ID",
    });
  }
};

// @desc    Update an incident
// @route   PUT /api/incidents/:id

const updateIncident = async (req, res) => {
  try {
    const {
      title,
      description,
      project,
      deployment,
      severity,
      status,
    } = req.body;

    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    // Determine the Project that the Incident will belong to.
    const targetProject =
      project !== undefined
        ? project
        : incident.project.toString();

    // Determine the Deployment that the Incident will reference.
    const targetDeployment =
      deployment !== undefined
        ? deployment
        : incident.deployment
          ? incident.deployment.toString()
          : null;

    // Validate the target Project.
    const existingProject = await Project.findById(targetProject);

    if (!existingProject) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // Validate the final Project-Deployment relationship.
    if (targetDeployment) {
      const existingDeployment =
        await Deployment.findById(targetDeployment);

      if (!existingDeployment) {
        return res.status(404).json({
          success: false,
          message: "Deployment not found",
        });
      }

      if (
        existingDeployment.project.toString() !==
        targetProject.toString()
      ) {
        return res.status(400).json({
          success: false,
          message: "Deployment does not belong to this project",
        });
      }
    }

    // Update only the fields supplied in the request.
    if (title !== undefined) incident.title = title;
    if (description !== undefined) incident.description = description;
    if (project !== undefined) incident.project = project;
    if (deployment !== undefined) {
      incident.deployment = deployment || null;
    }
    if (severity !== undefined) incident.severity = severity;
    if (status !== undefined) incident.status = status;

    await incident.save();

    await incident.populate([
      { path: "project", select: "name" },
      { path: "deployment", select: "version environment status" },
    ]);

    return res.status(200).json({
      success: true,
      data: incident,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


// @desc    Delete an incident
// @route   DELETE /api/incidents/:id
const deleteIncident = async (req, res) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Incident deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid incident ID",
    });
  }
};

// @desc    Add an update to an incident
// @route   POST /api/incidents/:id/updates
const addIncidentUpdate = async (req, res) => {
  try {
    const { message, updatedBy } = req.body;

    if (
      typeof message !== "string" ||
      !message.trim() ||
      typeof updatedBy !== "string" ||
      !updatedBy.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Message and updatedBy are required",
      });
    }

    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    incident.updates.push({
      message: message.trim(),
      updatedBy: updatedBy.trim(),
    });

    await incident.save();

    res.status(200).json({
      success: true,
      data: incident.updates,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getIncidents,
  createIncident,
  getIncidentById,
  updateIncident,
  deleteIncident,
  addIncidentUpdate,
};
