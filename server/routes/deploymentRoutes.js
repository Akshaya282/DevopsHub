
const express = require("express");
const router = express.Router();

const {
  getDeployments,
  createDeployment,
  getDeploymentById,
  updateDeployment,
  deleteDeployment,
} = require("../controllers/deploymentController");

// Get all deployments and create a deployment
router.route("/")
  .get(getDeployments)
  .post(createDeployment);

// Get, update and delete a specific deployment
router.route("/:id")
  .get(getDeploymentById)
  .put(updateDeployment)
  .delete(deleteDeployment);

module.exports = router;
