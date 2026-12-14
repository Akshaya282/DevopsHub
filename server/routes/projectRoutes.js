
const express = require("express");
const router = express.Router();

const {
  getProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");

// GET all projects
router.get("/", getProjects);

// CREATE project
router.post("/", createProject);

// GET project by ID
router.get("/:id", getProjectById);

// UPDATE project
router.put("/:id", updateProject);

// DELETE project
router.delete("/:id", deleteProject);

module.exports = router;
