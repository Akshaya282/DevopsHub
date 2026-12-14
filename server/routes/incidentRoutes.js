
const express = require("express");
const router = express.Router();

const {
  getIncidents,
  createIncident,
  getIncidentById,
  updateIncident,
  deleteIncident,
  addIncidentUpdate,
} = require("../controllers/incidentController");

// Get all incidents and create a new incident
router.route("/")
  .get(getIncidents)
  .post(createIncident);

// Get, update and delete a specific incident
router.route("/:id")
  .get(getIncidentById)
  .put(updateIncident)
  .delete(deleteIncident);

// Add an update to an incident
router.post("/:id/updates", addIncidentUpdate);

module.exports = router;
