
const crypto = require("crypto");
const mongoose = require("mongoose");

const Deployment = require("../models/Deployment");
const Incident = require("../models/Incident");

// Process deployment and incident changes inside one transaction.
const processWebhookTransaction = async (deploymentId, status) => {
  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      // 1. Find the deployment inside the transaction.
      const deployment = await Deployment.findById(deploymentId).session(session);

      if (!deployment) {
        const error = new Error("Deployment not found");
        error.statusCode = 404;
        throw error;
      }

      // 2. Update the deployment status.
      deployment.status = status;
      await deployment.save({ session });

      let incident = null;
      let incidentCreated = false;

      // 3. Handle failed production deployments.
      if (
        deployment.environment === "production" &&
        deployment.status === "failed"
      ) {
        const webhookKey =
          `${deployment.project.toString()}:${deployment.version}`;

        incident = await Incident.findOne({ webhookKey }).session(session);

        // 4. Create an incident if one doesn't exist.
        if (!incident) {
          incident = new Incident({
            title: `Production deployment failed: ${deployment.version}`,
            description: `Production deployment ${deployment.version} failed and requires investigation.`,
            project: deployment.project,
            deployment: deployment._id,
            webhookKey,
            severity: "high",
            status: "open",
          });

          await incident.save({ session });
          incidentCreated = true;
        } else if (incident.status === "resolved") {
          // 5. Reopen a previously resolved incident.
          incident.status = "open";
          incident.severity = "high";
          incident.deployment = deployment._id;

          incident.updates.push({
            message:
              "A new failure was reported for this Project and version.",
            updatedBy: "Deployment webhook",
          });

          await incident.save({ session });
        }
      }

      // Save the result from this transaction attempt.
      result = {
        deployment,
        incidentCreated,
        incident,
      };
    });

    return result;
  } finally {
    await session.endSession();
  }
};

const receiveDeploymentWebhook = async (req, res) => {
  try {
    // 1. Verify the webhook secret.
    const receivedSecret = req.headers["x-webhook-secret"];
    const expectedSecret = process.env.WEBHOOK_SECRET;

    if (!expectedSecret || !receivedSecret) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: missing webhook secret",
      });
    }

    const receivedBuffer = Buffer.from(receivedSecret);
    const expectedBuffer = Buffer.from(expectedSecret);

    if (
      receivedBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(receivedBuffer, expectedBuffer)
    ) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: invalid webhook secret",
      });
    }

    // 2. Validate the request body.
    const { deploymentId, status } = req.body;

    if (!deploymentId || !status) {
      return res.status(400).json({
        success: false,
        message: "Deployment ID and status are required",
      });
    }

    const allowedStatuses = [
      "pending",
      "success",
      "failed",
      "rolled-back",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid deployment status",
      });
    }

    // 3. Process both database operations atomically.
    let data;

    try {
      data = await processWebhookTransaction(deploymentId, status);
    } catch (error) {
      // A simultaneous webhook may have created the same incident.
      // Retry in a fresh transaction so we can find and reuse it.
      if (error.code !== 11000) {
        throw error;
      }

      data = await processWebhookTransaction(deploymentId, status);
    }

    // 4. Send the successful response.
    return res.status(200).json({
      success: true,
      message: "Deployment webhook processed successfully",
      data,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid deployment ID",
      });
    }

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { receiveDeploymentWebhook };
