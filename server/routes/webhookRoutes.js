
const express = require("express");
const router = express.Router();

const {
  receiveDeploymentWebhook,
} = require("../controllers/webhookController");

router.post("/deployments", receiveDeploymentWebhook);

module.exports = router;
